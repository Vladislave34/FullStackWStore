using Core.Models.Cart;

namespace Core.Interfaces;

public interface ICartService
{
    Task<Guid> AddCart(CancellationToken ct);
    Task UpdateCart(Guid id, CartAddUpdateModel model, CancellationToken ct);
    Task RemoveCart(Guid id, CancellationToken ct);
    Task RemoveAllCarts(CancellationToken ct);
    
    Task<IEnumerable<CartItemModel>> GetAllCarts(CancellationToken ct);
    
    Task<CartItemModel> GetCartById(Guid id, CancellationToken ct);

    Task<bool> HasCart(CancellationToken ct);
    Task<CartItemModel> GetCartItemByUser(CancellationToken ct);
}