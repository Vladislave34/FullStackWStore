using AutoMapper;
using AutoMapper.QueryableExtensions;
using Core.Interfaces;
using Core.Models.Order;
using Domain;
using Domain.Entities;
using Domain.Entities.Constants;
using Microsoft.EntityFrameworkCore;

namespace Core.Services;

public class OrderService(
    AppStoreContext context,
    IRedisService redisService,
    IMapper mapper,
    ITelegramNotificationService telegramService,
    IAuthService authService) : IOrderService
{
    private static decimal CalculateUnitPrice(ProductVariantEntity variant)
    {
        var salePercent = variant.Sale != null && !variant.Sale.IsDeleted ? variant.Sale.Percent : 0;
        var discounted = variant.Price - variant.Price * (salePercent / 100m);
        return Math.Round(discounted, 0, MidpointRounding.AwayFromZero);
    }

    private async Task<bool> IsAdminAsync(Guid userId)
    {
        return await context.UserRoles
            .AnyAsync(ur => ur.UserId == userId && ur.Role.Name == "Admin");
    }

    private async Task EnsureCanManageOrderAsync(OrderEntity order, Guid userId)
    {
        if (await IsAdminAsync(userId))
            return;

        var store = await context.Stores
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.OwnerId == userId && !s.IsDeleted);

        if (store == null || !order.Items.Any(i => i.ProductVariant.Product.StoreId == store.Id))
            throw new UnauthorizedAccessException("You do not have permission to manage this order");
    }

    public async Task AddOrder(OrderAddUpdateModel model)
    {
        var userId = await authService.GetUserIdAsync();

        var requestedIds = model.CartItemIds?
            .Where(id => id != Guid.Empty)
            .Distinct()
            .ToList() ?? new List<Guid>();

        if (requestedIds.Count == 0)
            throw new Exception("No valid items selected");

        var addressExists = await context.Adrresses
            .AnyAsync(x => x.Id == model.AddressId && !x.IsDeleted && x.UserId == userId);
        if (!addressExists)
            throw new Exception("Address not found");

        var paymentExists = await context.Payments
            .AnyAsync(x => x.Id == model.PaymentId && !x.IsDeleted && x.UserId == userId);
        if (!paymentExists)
            throw new Exception("Payment not found");

        var cart = await context.Carts
            .Include(x => x.Items.Where(i => !i.IsDeleted))
                .ThenInclude(x => x.ProductVariant)
                    .ThenInclude(v => v.Sale)
            .Include(x => x.Items.Where(i => !i.IsDeleted))
                .ThenInclude(x => x.ProductVariant)
                    .ThenInclude(v => v.Product)
            .FirstOrDefaultAsync(x => x.UserId == userId && !x.IsDeleted);

        if (cart == null)
            throw new Exception("Cart not found");

        if (!cart.Items.Any())
            throw new Exception("Cart is empty");

        var selectedItems = cart.Items
            .Where(x => requestedIds.Contains(x.Id) && !x.IsDeleted)
            .ToList();

        if (selectedItems.Count != requestedIds.Count)
            throw new Exception("Some selected items were not found in your cart");

        if (selectedItems.Any(x => x.Quantity <= 0))
            throw new Exception("Invalid item quantity");

        if (selectedItems.Any(x =>
                x.ProductVariant == null
                || x.ProductVariant.IsDeleted
                || x.ProductVariant.Product == null
                || x.ProductVariant.Product.IsDeleted))
            throw new Exception("One or more selected products are no longer available");

        var itemsByStore = selectedItems
            .GroupBy(x => x.ProductVariant.Product.StoreId)
            .ToList();

        await using var transaction = await context.Database.BeginTransactionAsync();

        foreach (var storeGroup in itemsByStore)
        {
            var orderItems = storeGroup.Select(x =>
            {
                var unitPrice = CalculateUnitPrice(x.ProductVariant);
                return new OrderItemEntity
                {
                    ProductVariantId = x.ProductVariantId,
                    Quantity = x.Quantity,
                    Price = unitPrice
                };
            }).ToList();

            var order = new OrderEntity
            {
                UserId = userId,
                Status = OrderStatus.Pending,
                TotalPrice = orderItems.Sum(i => i.Price * i.Quantity),
                Items = orderItems,
                AdrressId = model.AddressId,
                PaymentId = model.PaymentId
            };

            await context.Orders.AddAsync(order);
        }

        foreach (var cartItem in selectedItems)
            cartItem.IsDeleted = true;

        await context.SaveChangesAsync();
        await transaction.CommitAsync();

        await redisService.RemoveByPrefixAsync("orders:");
        await redisService.RemoveByPrefixAsync("order:");
        await redisService.RemoveAsync($"cartitems:all:{userId}");
        await redisService.RemoveAsync("cartitems:all");
        await redisService.RemoveAsync($"cart:user:{userId}");
        await redisService.RemoveAsync($"cart:{cart.Id}");
        foreach (var cartItem in selectedItems)
            await redisService.RemoveAsync($"cartitem:{cartItem.Id}");
    }

    public async Task UpdateOrderStatus(Guid id, UpdateOrderStatusModel model)
    {
        var userId = await authService.GetUserIdAsync();
        var order = await context.Orders
            .Include(x => x.User)
            .Include(x => x.Items)
                .ThenInclude(i => i.ProductVariant)
                    .ThenInclude(v => v.Product)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (order == null)
            throw new Exception("Order not found");

        await EnsureCanManageOrderAsync(order, userId);

        if (order.Status is OrderStatus.Cancelled or OrderStatus.Delivered)
            throw new Exception("Cannot update this order");

        if (!Enum.TryParse<OrderStatus>(model.Status, ignoreCase: true, out var newStatus))
            throw new Exception($"Invalid status: {model.Status}");

        order.Status = newStatus;

        await context.SaveChangesAsync();

        if (order.User?.TelegramChatId != null)
        {
            await telegramService.SendOrderStatusAsync(
                order.User.TelegramChatId.Value,
                newStatus.ToString(),
                order.Id
            );
        }

        await redisService.RemoveAsync($"order:{id}");
        await redisService.RemoveByPrefixAsync("orders:");
    }

    public async Task CancelOrder(Guid id)
    {
        var userId = await authService.GetUserIdAsync();
        var order = await context.Orders
            .Include(x => x.User)
            .Include(x => x.Items)
                .ThenInclude(i => i.ProductVariant)
                    .ThenInclude(v => v.Product)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (order == null)
            throw new Exception("Order not found");

        await EnsureCanManageOrderAsync(order, userId);

        if (order.Status is OrderStatus.Cancelled or OrderStatus.Delivered)
            throw new Exception("Cannot cancel this order");

        order.Status = OrderStatus.Cancelled;

        await context.SaveChangesAsync();

        await redisService.RemoveAsync($"order:{id}");
        await redisService.RemoveByPrefixAsync("orders:");
    }

    public async Task<IEnumerable<OrderItemModel>> GetAllOrders()
    {
        var cache = await redisService.GetAsync<List<OrderItemModel>>("orders:all");
        if (cache != null) return cache;

        var items = await context.Orders
            .Where(x => !x.IsDeleted)
            .OrderByDescending(x => x.CreatedAt)
            .ProjectTo<OrderItemModel>(mapper.ConfigurationProvider)
            .ToListAsync();

        await redisService.SetAsync("orders:all", items, TimeSpan.FromMinutes(10));
        return items;
    }

    public async Task<IEnumerable<OrderItemModel>> GetMyOrders()
    {
        var userId = await authService.GetUserIdAsync();
        string key = $"orders:user:{userId}";

        var cache = await redisService.GetAsync<List<OrderItemModel>>(key);
        if (cache != null) return cache;

        var items = await context.Orders
            .Where(x => !x.IsDeleted && x.UserId == userId)
            .OrderByDescending(x => x.CreatedAt)
            .ProjectTo<OrderItemModel>(mapper.ConfigurationProvider)
            .ToListAsync();

        await redisService.SetAsync(key, items, TimeSpan.FromMinutes(10));
        return items;
    }

    public async Task<OrderItemModel> GetOrderById(Guid id)
    {
        var userId = await authService.GetUserIdAsync();

        var entity = await context.Orders
            .Where(x => x.Id == id && !x.IsDeleted)
            .Include(x => x.Adrress)
            .Include(x => x.Payment)
            .Include(x => x.Items)
                .ThenInclude(x => x.ProductVariant)
                    .ThenInclude(x => x.Product)
            .Include(x => x.Items)
                .ThenInclude(x => x.ProductVariant)
                    .ThenInclude(x => x.Color)
            .Include(x => x.Items)
                .ThenInclude(x => x.ProductVariant)
                    .ThenInclude(x => x.Size)
            .Include(x => x.Items)
                .ThenInclude(x => x.ProductVariant)
                    .ThenInclude(x => x.Image.Where(i => !i.IsDeleted))
            .AsNoTracking()
            .FirstOrDefaultAsync();

        if (entity == null)
            throw new Exception("Order not found");

        if (entity.UserId != userId)
            await EnsureCanManageOrderAsync(entity, userId);

        var item = mapper.Map<OrderItemModel>(entity);
        await redisService.SetAsync($"order:{id}", item, TimeSpan.FromMinutes(10));
        return item;
    }

    public async Task<IEnumerable<OrderItemModel>> GetOrdersForStore()
    {
        var userId = await authService.GetUserIdAsync();
        var store = await context.Stores.FirstOrDefaultAsync(x => x.OwnerId == userId && !x.IsDeleted);
        if (store == null)
            throw new Exception("Store not found");
        string key = $"orders:store:{store.Id}";

        var cache = await redisService.GetAsync<List<OrderItemModel>>(key);
        if (cache != null) return cache;

        var items = await context.Orders
            .Where(x => !x.IsDeleted && x.Items.Any(i =>
                i.ProductVariant.Product.StoreId == store.Id))
            .OrderByDescending(x => x.CreatedAt)
            .ProjectTo<OrderItemModel>(mapper.ConfigurationProvider)
            .ToListAsync();

        await redisService.SetAsync(key, items, TimeSpan.FromMinutes(10));
        return items;
    }
}
