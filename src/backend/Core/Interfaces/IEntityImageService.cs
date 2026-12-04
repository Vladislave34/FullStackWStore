namespace Core.Interfaces;

public interface IEntityImageService<TEntity, TAddModel, TItemModel>
    where TEntity : class, IImageEntity
    where TAddModel : class, IImageAddModel
    where TItemModel : class, IImageItemModel
{
    Task<List<TItemModel>> GetAllImages(Guid parentId, CancellationToken ct);
    Task AddAllImages(Guid parentId, List<TAddModel> images, CancellationToken ct);
    Task DeleteAllImages(Guid parentId, CancellationToken ct);
    Task DeleteImage(Guid id, CancellationToken ct);
    Task UpdateAllImages(Guid parentId, List<TAddModel> images, CancellationToken ct);
}