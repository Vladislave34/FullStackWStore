using Core.Models.Size;

namespace Core.Interfaces;

public interface ISizeService 
{
    Task AddSize(SizeAddUpdateModel model, CancellationToken ct);
    Task UpdateSize(Guid id, SizeAddUpdateModel model, CancellationToken ct);
    Task RemoveSize(Guid id, CancellationToken ct);
    Task RemoveAllSizes(CancellationToken ct);
    
    Task<IEnumerable<SizeItemModel>> GetAllSizes(CancellationToken ct);
    
    Task<SizeItemModel> GetSizeById(Guid id, CancellationToken ct);
}