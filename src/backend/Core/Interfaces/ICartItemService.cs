using Core.Models.CartItem;
using Core.Models.Product;

namespace Core.Interfaces;

public interface ICartItemService
{
    Task AddCartItem(CartItemAddUpdateModel model,  CancellationToken ct);
    Task UpdateCartItem(Guid id, CartItemAddUpdateModel model, CancellationToken ct);
    Task RemoveCartItem(Guid id, CancellationToken ct);
    Task RemoveAllCartItems(CancellationToken ct);
    
    Task<IEnumerable<CartItemItemModel>> GetAllCartItems(CancellationToken ct);
    
    Task<CartItemItemModel> GetCartItemById(Guid id, CancellationToken ct);
    
    Task<IEnumerable<CartItemItemModel>> GetCartItemsByUser(CancellationToken ct);
   
}