using AutoMapper;
using AutoMapper.QueryableExtensions;
using Core.Interfaces;
using Core.Models.Color;
using Core.Validators;
using Domain;
using Domain.Entities;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Services;

public class ColorService(AppStoreContext context, IMapper mapper) : IColorService
{
    public async Task<IEnumerable<ColorItemModel>> GetAllColors(string lang, CancellationToken ct)
    {
        
          var colors =   await context.Colors
                .Where(d=> d.IsDeleted == false)
                .ProjectTo<ColorItemModel>(mapper.ConfigurationProvider)
                .ToListAsync(ct);
          var localized = colors.Select(x => Localize(x, lang)).ToList();
          return localized;
    }

    public async Task AddColor(ColorAddUpdateModel model, CancellationToken ct)
    {
        var validator = new ColorValidator(context);
        await validator.ValidateAndThrowAsync(model, ct);
        var entity = mapper.Map<ColorEntity>(model);
        await context.Colors.AddAsync(entity, ct);
        await context.SaveChangesAsync(ct);
        
    }

    public async Task UpdateColor(ColorAddUpdateModel model, CancellationToken ct)
    {
        var entity = await context.Colors.SingleOrDefaultAsync(x => x.Name == model.Name, ct)
                     ?? throw new Exception("Color not found");
        var validator = new ColorValidator(context, excludeId: entity.Id);
        await validator.ValidateAndThrowAsync(model, ct);
        mapper.Map(model, entity); 
        entity.UpdatedAt = DateTime.SpecifyKind(DateTime.Now, DateTimeKind.Utc);
        await context.SaveChangesAsync(ct);
    }

    public async Task RemoveColor(Guid id, CancellationToken ct)
    {
        var old_entity = await context.Colors.SingleOrDefaultAsync(x=> x.Id == id, ct);
        old_entity.IsDeleted = true;
        await context.SaveChangesAsync(ct);
    }

    public async Task RemoveAllColors(CancellationToken ct)
    {
        foreach (var entity in await context.Colors.ToListAsync(ct))
        {
            entity.IsDeleted = true;
        }
        await context.SaveChangesAsync(ct);
    }
    public async Task<ColorItemModel> GetColorById(Guid id, string lang, CancellationToken ct)
    {
        var entity = await context.Colors.FirstOrDefaultAsync(x=> x.Id == id && !x.IsDeleted, ct)
                     ?? throw new Exception("Color not found");
        var color = mapper.Map<ColorItemModel>(entity);
        var localized = Localize(color, lang);
        return localized;
    }
    private static ColorItemModel Localize(ColorItemModel model, string lang)
    {
        if (lang.StartsWith("uk", StringComparison.OrdinalIgnoreCase))
            model = model with { Name = model.NameUk ?? model.Name };

        return model;
    }
}