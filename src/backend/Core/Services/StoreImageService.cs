using AutoMapper;
using AutoMapper.QueryableExtensions;
using Core.Interfaces;
using Core.Models.Store;
using Core.Models.StoreImage;
using Domain;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Core.Services;

public class StoreImageService(AppStoreContext context, IMinioImageService imageService, IMapper mapper ) : IStoreImageService
{
    public async Task<List<StoreImageItemModel>> GetAllImages(Guid storeId, CancellationToken ct)
    {
        var images = await context.StoreImages
            .Where(x => x.StoreId == storeId)
            .ProjectTo<StoreImageItemModel>(mapper.ConfigurationProvider)
            .ToListAsync(ct);
        return images;
    }

    public async Task AddAllImages(Guid storeId, List<StoreImageAddUpdateModel> images, CancellationToken ct)
    {
        var entities = new List<StoreImageEntity>();
        foreach (var image in images)
        {
            var path = await imageService.UploadImageAsync(image.file, ct);
            var entity = new StoreImageEntity
            {
                StoreId = storeId,
                Path = path
            };
            entities.Add(entity);
        }
        
        await context.StoreImages.AddRangeAsync(entities, ct);
        await context.SaveChangesAsync(ct);
    }

    public async Task DeleteAllImages(Guid storeId, CancellationToken ct)
    {
        var entity = await context.Stores
            .Include(s => s.Images)
            .FirstOrDefaultAsync(s => s.Id == storeId, ct);
        foreach (var ent in entity.Images)
        {
            await imageService.DeleteImageAsync(ent.Path, ct);
            ent.IsDeleted = true;
        }
        await context.SaveChangesAsync(ct);
    }
    public async Task DeleteImage(Guid id, CancellationToken ct)
    {
        var entity = await context.StoreImages.FirstOrDefaultAsync(x => x.Id == id, ct);
        
        await imageService.DeleteImageAsync(entity.Path, ct);
        entity.IsDeleted = true;
        
        await context.SaveChangesAsync(ct);
    }

    public async Task UpdateAllImages(Guid storeId, List<StoreImageAddUpdateModel> images, CancellationToken ct)
    {
        
        await DeleteAllImages(storeId, ct);
        await AddAllImages(storeId, images, ct);
    }
}