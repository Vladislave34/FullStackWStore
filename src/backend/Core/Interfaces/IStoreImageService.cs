using Core.Models.StoreImage;

namespace Core.Interfaces;

public interface IStoreImageService
{
    Task<List<StoreImageItemModel>> GetAllImages(Guid storeId, CancellationToken ct);
    Task AddAllImages(Guid storeId, List<StoreImageAddUpdateModel> images, CancellationToken ct);
    Task DeleteAllImages(Guid storeId, CancellationToken ct);
    Task UpdateAllImages(Guid storeId, List<StoreImageAddUpdateModel> images, CancellationToken ct);
    Task DeleteImage(Guid id, CancellationToken ct);
}