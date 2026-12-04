using Core.Models.Product;
using Core.Models.ProductVariant;

namespace Core.Interfaces;

public interface IProductVariantServices
{
    Task AddProductVariant(ProductVariantAddUpdateModel model,  CancellationToken ct);
    Task UpdateProductVariant(Guid id, ProductVariantAddUpdateModel model,  CancellationToken ct);
    Task RemoveProductVariant(Guid id,  CancellationToken ct);
    Task RemoveAllProductVariants(CancellationToken ct);
    
    Task<IEnumerable<ProductVariantItemModel>> GetAllProductVariantsByProductId(Guid productId,  CancellationToken ct);
    
    Task<ProductVariantItemModel> GetProductVariantById(Guid id,  CancellationToken ct);
}