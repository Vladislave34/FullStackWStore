using Core.Models.Product;
using Domain.Entities;

namespace Core.Interfaces;

public interface IProductService
{
    Task AddProduct(ProductAddUpdateModel model, CancellationToken ct);
    Task UpdateProduct(Guid id, ProductAddUpdateModel model, CancellationToken ct);
    Task RemoveProduct(Guid id, CancellationToken ct);
    Task RemoveAllProducts(CancellationToken ct);
    
    Task<PageResult<ProductItemModel>> GetAllProducts(string lang, CancellationToken ct,  int pageNumber = 1, int pageSize = 10);

    Task<PageResult<ProductItemModel>> GetAllProducts(string lang, string? query,
        Guid? categoryId, Guid? genderId, Guid? colorId, Guid? sizeId, CancellationToken ct,
        int pageNumber = 1, int pageSize = 10);    
    Task<ProductItemModel> GetProductById(Guid id, string lang,  CancellationToken ct);
    
    Task<PageResult<ProductItemModel>> GetProductsByStoreId(Guid storeId,  string lang, CancellationToken ct,   int pageNumber = 1, int pageSize = 10);

    Task<PageResult<ProductItemModel>> GetProductsByStoreId(Guid storeId, string lang, Guid categoryId, CancellationToken ct,
        int pageNumber = 1, int pageSize = 10);

    Task<PageResult<ProductItemModel>> GetAllProducts(string lang, string? query, Guid? categoryId,
        Guid? genderId, bool? hasSale, Guid? colorId, Guid? sizeId, CancellationToken ct,
        int pageNumber = 1, int pageSize = 10);

    Task<PageResult<ProductItemModel>> GetProductsByStoreId(Guid storeId, string lang, Guid? categoryId,
        string searchQuery, CancellationToken ct,
        int pageNumber = 1, int pageSize = 10);
}