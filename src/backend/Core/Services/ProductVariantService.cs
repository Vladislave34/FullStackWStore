using AutoMapper;
using Core.Interfaces;
using Core.Models.ProductVariant;
using Core.Models.ProductVariantImage;
using Domain;
using Domain.Entities;
using AutoMapper.QueryableExtensions;
using Core.Models.Product;
using Microsoft.EntityFrameworkCore;

namespace Core.Services;

public class ProductVariantService(
    AppStoreContext context,
    IRedisService redisService,
    IMapper mapper,
    ISearchService searchService,
    IEntityImageService<ProductVariantImageEntity,
            ProductVariantImageAddModel,
            ProductVariantImageItemModel>
            productImageService
    ) : IProductVariantServices
{
    private async Task ReindexProductAsync(Guid productId, CancellationToken ct)
    {
        var product = await context.Products
            .Include(p => p.Variants.Where(v => !v.IsDeleted))
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == productId && !p.IsDeleted, ct);

        if (product != null)
        {
            await searchService.IndexProductAsync(product);
        }
    }
    public async Task AddProductVariant(ProductVariantAddUpdateModel model,  CancellationToken ct)
    {
        var entity = mapper.Map<ProductVariantEntity>(model);
        await context.ProductVariants.AddAsync(entity, ct);
        await context.SaveChangesAsync(ct);
        await ReindexProductAsync(entity.ProductId, ct);

        if (model.Images is { Count: > 0 })
        {
            await productImageService.AddAllImages(entity.Id,
                model.Images.Select(f => new ProductVariantImageAddModel() { file = f }).ToList(), ct);
        }

        
        var reloaded = await context.ProductVariants
            .Include(x => x.Image)
            .AsNoTracking()
            .FirstAsync(x => x.Id == entity.Id, ct);

        var variant = mapper.Map<ProductVariantItemModel>(reloaded);
        await redisService.SetAsync($"productvariant:{variant.Id}", variant, TimeSpan.FromMinutes(10));
        await redisService.RemoveByPrefixAsync($"productvariants:{entity.ProductId}");
        await redisService.RemoveByPrefixAsync($"products:");
        await redisService.RemoveByPrefixAsync($"product:");
    }

    public async Task UpdateProductVariant(Guid id, ProductVariantAddUpdateModel model,  CancellationToken ct)
    {
        var entity = await context.ProductVariants
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        if (entity == null)
            throw new Exception("ProductVariant not found");

        mapper.Map(model, entity);
        if (model.Images is { Count: > 0 })
        {
            await productImageService.UpdateAllImages(entity.Id,
                model.Images.Select(f => new ProductVariantImageAddModel() { file = f }).ToList(), ct);
        }

        await context.SaveChangesAsync(ct);
        await ReindexProductAsync(entity.ProductId, ct);

        
        var reloaded = await context.ProductVariants
            .Include(x => x.Image)
            .AsNoTracking()
            .FirstAsync(x => x.Id == entity.Id, ct);

        var variant = mapper.Map<ProductVariantItemModel>(reloaded);
        await redisService.SetAsync($"productvariant:{entity.Id}", variant, TimeSpan.FromMinutes(10));
        await redisService.RemoveByPrefixAsync($"productvariants:{entity.ProductId}");
        await redisService.RemoveByPrefixAsync($"products:");
        await redisService.RemoveByPrefixAsync($"product:");
        await redisService.RemoveByPrefixAsync($"order:");
        await redisService.RemoveByPrefixAsync($"orders");
    }

    public async Task RemoveProductVariant(Guid id,  CancellationToken ct)
    {
        var entity = await context.ProductVariants
            .Include(x => x.Image)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        if (entity == null)
            throw new Exception("ProductVariant not found");

        entity.IsDeleted = true;

        foreach (var img in entity.Image)
        {
            img.IsDeleted = true;
            await productImageService.DeleteImage(img.Id, ct);
        }

        await context.SaveChangesAsync(ct);
        await ReindexProductAsync(entity.ProductId, ct);
        await redisService.RemoveAsync($"productvariant:{id}");
        await redisService.RemoveByPrefixAsync($"productvariants:{entity.ProductId}");
        await redisService.RemoveByPrefixAsync("products:");
        await redisService.RemoveByPrefixAsync("product:");
    }

    public async Task RemoveAllProductVariants(CancellationToken ct)
    {
        var entities = await context.ProductVariants
            .Where(x => !x.IsDeleted)
            .ToListAsync(ct);

        foreach (var entity in entities)
        {
            entity.IsDeleted = true;
            await productImageService.DeleteImage(entity.Id, ct);
            await redisService.RemoveAsync($"productvariant:{entity.Id}");
        }

        await context.SaveChangesAsync(ct);
        await searchService.ReindexAllAsync();
        await redisService.RemoveByPrefixAsync("productvariants:");
        await redisService.RemoveByPrefixAsync("products:");
        await redisService.RemoveByPrefixAsync($"product:");
    }

    public async Task<IEnumerable<ProductVariantItemModel>> GetAllProductVariantsByProductId(
        Guid productId,  CancellationToken ct)
    {
        string key = $"productvariants:{productId}";
        var cached = await redisService.GetAsync<IEnumerable<ProductVariantItemModel>>(key);
        if (cached != null) return cached;

        var query = context.ProductVariants
            .Where(x => !x.IsDeleted && x.ProductId == productId);

       
        var productVariants = await query
            .OrderBy(x => x.CreatedAt)
            .Include(x => x.Image)
            .ProjectTo<ProductVariantItemModel>(mapper.ConfigurationProvider)
            .ToListAsync(ct);

        

        await redisService.SetAsync(key, productVariants, TimeSpan.FromMinutes(10));
        return productVariants;
    }

    public async Task<ProductVariantItemModel> GetProductVariantById(Guid id,  CancellationToken ct)
    {
        string key = $"productvariant:{id}";
        var cache = await redisService.GetAsync<ProductVariantItemModel>(key);
        if (cache != null) return cache;

        var entity = await context.ProductVariants
            .Include(x => x.Image)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);

        var variant = mapper.Map<ProductVariantItemModel>(entity);
        await redisService.SetAsync(key, variant, TimeSpan.FromMinutes(10));
        return variant;
    }
}