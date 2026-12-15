using AutoMapper;
using AutoMapper.QueryableExtensions;
using Core.Interfaces;
using Core.Models.CartItem;
using Core.Models.Product;
using Domain;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Core.Services;

public class CartItemService(AppStoreContext  context, IRedisService redisService, IMapper mapper, IAuthService authService, ISearchService searchService) : ICartItemService
{
    private static decimal CalculateUnitPrice(ProductVariantEntity variant)
    {
        var salePercent = variant.Sale != null && !variant.Sale.IsDeleted ? variant.Sale.Percent : 0;
        var discounted = variant.Price - variant.Price * (salePercent / 100m);
        return Math.Round(discounted, 0, MidpointRounding.AwayFromZero);
    }

    public async Task AddCartItem(CartItemAddUpdateModel model, CancellationToken ct)
    {
        var userId = await authService.GetUserIdAsync();
        var ownsCart = await context.Carts
            .AnyAsync(x => x.Id == model.CartId && x.UserId == userId && !x.IsDeleted, ct);
        if (!ownsCart)
            throw new Exception("This cart does not belong to you");

        if (model.Quantity <= 0)
            throw new Exception("Quantity must be greater than zero");

        var variant = await context.ProductVariants
            .Include(v => v.Sale)
            .Include(v => v.Product)
            .FirstOrDefaultAsync(v => v.Id == model.ProductVariantId && !v.IsDeleted && !v.Product.IsDeleted, ct)
            ?? throw new Exception("Product variant not found");

        var unitPrice = CalculateUnitPrice(variant);

        var existing = await context.CartItems
            .FirstOrDefaultAsync(x => x.CartId == model.CartId
                                      && x.ProductVariantId == model.ProductVariantId
                                      && !x.IsDeleted, ct);

        if (existing != null)
        {
            existing.Quantity += model.Quantity;
            existing.Price = unitPrice;
            await context.SaveChangesAsync(ct);
            var item_ = mapper.Map<CartItemItemModel>(existing);
            await redisService.SetAsync($"cartitem:{item_.Id}", item_, TimeSpan.FromMinutes(10));
            await redisService.RemoveAsync("cartitems:all");
            await redisService.RemoveByPrefixAsync("cartitems:all:");
            await redisService.RemoveAsync($"cart:user:{userId}");
            await redisService.RemoveAsync($"cart:{model.CartId}");
            return;
        }

        var entity = mapper.Map<CartItemEntity>(model);
        entity.Price = unitPrice;
        await context.CartItems.AddAsync(entity, ct);
        await context.SaveChangesAsync(ct);

        var item = mapper.Map<CartItemItemModel>(entity);
        await redisService.SetAsync($"cartitem:{item.Id}", item, TimeSpan.FromMinutes(10));
        await redisService.RemoveAsync("cartitems:all");
        await redisService.RemoveByPrefixAsync("cartitems:all:");
        await redisService.RemoveAsync($"cart:user:{userId}");
        await redisService.RemoveAsync($"cart:{model.CartId}");
    }

    public async Task UpdateCartItem(Guid id, CartItemAddUpdateModel model, CancellationToken ct)
    {
        var userId = await authService.GetUserIdAsync();
        var entity = await context.CartItems
            .Include(x => x.Cart)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted && x.Cart.UserId == userId, ct);

        if (entity == null)
        {
            throw new Exception("Item not found");
        }

        var variant = await context.ProductVariants
            .Include(v => v.Sale)
            .Include(v => v.Product)
            .FirstOrDefaultAsync(v => v.Id == model.ProductVariantId && !v.IsDeleted && !v.Product.IsDeleted, ct)
            ?? throw new Exception("Product variant not found");

        mapper.Map(model, entity);
        entity.Price = CalculateUnitPrice(variant);
        await context.SaveChangesAsync(ct);
        var item = mapper.Map<CartItemItemModel>(entity);
        await redisService.SetAsync($"cartitem:{item.Id}", item, TimeSpan.FromMinutes(10));
        await redisService.RemoveAsync("cartitems:all");
        await redisService.RemoveByPrefixAsync("cartitems:all:");
        await redisService.RemoveAsync($"cart:user:{userId}");
        await redisService.RemoveAsync($"cart:{entity.CartId}");
    }

    public async Task RemoveCartItem(Guid id, CancellationToken ct)
    {
        var entity = await context.CartItems.FirstOrDefaultAsync(x=>x.Id == id && !x.IsDeleted, ct);
        if (entity == null)
        {
            throw new Exception("Item not found");
            
        }
        entity.IsDeleted = true;
        await context.SaveChangesAsync(ct);
        await redisService.RemoveAsync($"cartitem:{entity.Id}");
        await redisService.RemoveAsync("cartitems:all");
        await redisService.RemoveByPrefixAsync("cartitems:all:");
    }

    public async Task RemoveAllCartItems(CancellationToken ct)
    {
        var entities =  await context.CartItems.Where(x=>!x.IsDeleted).ToListAsync(ct);
        foreach (var entity in entities)
        {
            entity.IsDeleted = true;
            await redisService.RemoveAsync($"cartitem:{entity.Id}");
        }
        await redisService.RemoveAsync("cartitems:all");
        await redisService.RemoveByPrefixAsync("cartitems:all:");
        await context.SaveChangesAsync(ct);
    }

    public async Task<IEnumerable<CartItemItemModel>> GetAllCartItems(CancellationToken ct)
    {
        var cache = await redisService.GetAsync<List<CartItemItemModel>>($"cartitems:all");
        if (cache != null)
        {
            return cache;
        }
        var items = await context.CartItems.Where(x=>!x.IsDeleted)
            .ProjectTo<CartItemItemModel>(mapper.ConfigurationProvider)
            .ToListAsync(ct);
        await redisService.SetAsync($"cartitems:all", items, TimeSpan.FromMinutes(10));
        return items;
    }

    public async Task<CartItemItemModel> GetCartItemById(Guid id, CancellationToken ct)
    {
        var cache = await redisService.GetAsync<CartItemItemModel>($"cartitem:{id}");
        if (cache != null)
        {
            return cache;
        }
        
        var entity = await context.CartItems.FirstOrDefaultAsync(x=>x.Id == id && !x.IsDeleted, ct);
        if (entity == null)
        {
            throw new Exception("Item not found");
            
        }
        var item = mapper.Map<CartItemItemModel>(entity);
        await redisService.SetAsync($"cartitem:{id}", item, TimeSpan.FromMinutes(10));
        await redisService.RemoveAsync("cartitems:all");
        await redisService.RemoveByPrefixAsync("cartitems:all:");
        return item;
    }

    public async Task<IEnumerable<CartItemItemModel>> GetCartItemsByUser(CancellationToken ct)
    {
        
        var userId = await authService.GetUserIdAsync();
        string cacheKey = $"cartitems:all:{userId}";
        var cache = await redisService.GetAsync<List<CartItemItemModel>>(cacheKey);
        if (cache != null) return cache;
        var entities = await context.CartItems
            .Where(x=>x.Cart.UserId == userId && !x.IsDeleted)
            .Include(x=>x.ProductVariant).Where(x=>!x.IsDeleted)
            .Include(x=>x.ProductVariant.Color)
            .Include(x=>x.ProductVariant.Size)
            .Include(x=>x.ProductVariant.Sale)
            .Include(x=>x.ProductVariant.Image.Where(i=>!i.IsDeleted))
            .Include(x=>x.ProductVariant.Product)
            .ToListAsync(ct);
        var items = mapper.Map<List<CartItemItemModel>>(entities);
        await redisService.SetAsync(cacheKey, items, TimeSpan.FromMinutes(10));
        return items;
    }

    
}