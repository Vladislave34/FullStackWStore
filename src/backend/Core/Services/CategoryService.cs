using AutoMapper;
using AutoMapper.QueryableExtensions;
using Core.Interfaces;
using Core.Models.Category;
using Core.Validators;
using Domain;
using Domain.Entities;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Services;

public class CategoryService(AppStoreContext context, IMapper mapper, IMinioImageService imageService, IRedisService redisService) : ICategoryService
{
    public async Task AddCategory(CategoryAddUpdateModel model, CancellationToken ct)
    {
        var validator = new CategoryValidator(context);
        await validator.ValidateAndThrowAsync(model, ct);
        var entity = mapper.Map<CategoryEntity>(model);
        entity.image = await imageService.UploadImageAsync(model.Image, ct);
        await context.Categories.AddAsync(entity, ct);
        await context.SaveChangesAsync(ct);

        var item = mapper.Map<CategoryItemModel>(entity);
        await redisService.SetAsync($"category:{entity.Id}:en", item, TimeSpan.FromMinutes(30));
        await redisService.SetAsync($"category:{entity.Id}:uk", Localize(item, "uk"), TimeSpan.FromMinutes(30));
        await redisService.RemoveAsync("categories:all:en");
        await redisService.RemoveAsync("categories:all:uk");
    }

    public async Task UpdateCategory(Guid id, CategoryAddUpdateModel model, CancellationToken ct)
    {
        var entity = await context.Categories.FindAsync(id);
        var validator = new CategoryValidator(context, excludeId: entity.Id);
        await validator.ValidateAndThrowAsync(model, ct);
        
        mapper.Map(model, entity);
        entity.image = await imageService.UpdateImageAsync(entity.image, model.Image, ct);
        entity.UpdatedAt = DateTime.SpecifyKind(DateTime.Now, DateTimeKind.Utc);
        await context.SaveChangesAsync(ct);

        var item = mapper.Map<CategoryItemModel>(entity);
        await redisService.SetAsync($"category:{entity.Id}:en", item, TimeSpan.FromMinutes(30));
        await redisService.SetAsync($"category:{entity.Id}:uk", Localize(item, "uk"), TimeSpan.FromMinutes(30));
        await redisService.RemoveAsync("categories:all:en");
        await redisService.RemoveAsync("categories:all:uk");
    }

    public async Task RemoveCategory(Guid id, CancellationToken ct)
    {
        var entity = await context.Categories.FindAsync(id);
        entity.IsDeleted = true;
        await imageService.DeleteImageAsync(entity.image, ct);
        await context.SaveChangesAsync(ct);
        await redisService.RemoveAsync($"category:{id}:en");
        await redisService.RemoveAsync($"category:{id}:uk");
        await redisService.RemoveAsync("categories:all:en");
        await redisService.RemoveAsync("categories:all:uk");
    }

    public async Task RemoveAllCategories(CancellationToken ct)
    {
        var entities = await context.Categories.ToListAsync(ct);
        foreach (var entity in entities)
        {
            entity.IsDeleted = true;
            await imageService.DeleteImageAsync(entity.image, ct);
            await redisService.RemoveAsync($"category:{entity.Id}:en");
            await redisService.RemoveAsync($"category:{entity.Id}:uk");
        }
        await context.SaveChangesAsync(ct);
        await redisService.RemoveAsync("categories:all:en");
        await redisService.RemoveAsync("categories:all:uk");
    }

    public async Task<IEnumerable<CategoryItemModel>> GetAllCategories(string lang, CancellationToken ct)
    {
        string key = $"categories:all:{lang}";

        var cache = await redisService.GetAsync<List<CategoryItemModel>>(key);
        if (cache != null) return cache;

        var categories = await context.Categories
            .Where(x => !x.IsDeleted)
            .ProjectTo<CategoryItemModel>(mapper.ConfigurationProvider)
            .ToListAsync(ct);

        var localized = categories.Select(c => Localize(c, lang)).ToList();
        await redisService.SetAsync(key, localized, TimeSpan.FromMinutes(10));

        return localized;
    }

    public async Task<CategoryItemModel> GetCategoryById(Guid id, string lang, CancellationToken ct)
    {
        string key = $"category:{id}:{lang}";

        var cache = await redisService.GetAsync<CategoryItemModel>(key);
        if (cache != null) return cache;

        var entity = await context.Categories
            .SingleOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        if (entity == null)
            throw new Exception("Category not found");

        var category = Localize(mapper.Map<CategoryItemModel>(entity), lang);
        await redisService.SetAsync(key, category, TimeSpan.FromMinutes(10));

        return category;
    }

    private static CategoryItemModel Localize(CategoryItemModel model, string lang)
    {
        if (lang.StartsWith("uk", StringComparison.OrdinalIgnoreCase))
            model = model with { Name = model.NameUk ?? model.Name };

        return model;
    }
}