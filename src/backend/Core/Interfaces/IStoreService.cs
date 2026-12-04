using Core.Models.Size;
using Core.Models.Store;
using Core.Models.User;

namespace Core.Interfaces;

public interface IStoreService
{
    Task<AuthResponseModel> AddStore(StoreAddUpdateModel model, CancellationToken ct);
    Task UpdateStore(Guid id, StoreAddUpdateModel model, CancellationToken ct);
    Task RemoveStore(Guid id, CancellationToken ct);
    Task RemoveAllStores(CancellationToken ct);
    
    Task<IEnumerable<StoreItemModel>> GetAllStores(CancellationToken ct);
    
    Task<StoreItemModel> GetStoreById(Guid id, CancellationToken ct);
    Task<StoreItemModel> GetStoreByUserId(CancellationToken ct);
}