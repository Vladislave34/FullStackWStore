using AutoMapper;
using AutoMapper.QueryableExtensions;
using Core.Interfaces;
using Core.Models.Feedback;
using Core.Models.ProductVariantImage;
using Domain;
using Domain.Entities;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Core.Services;

public class FeedbackService(AppStoreContext context,
    IRedisService redisService,
    IMapper mapper,
    IAuthService authService,
    IEntityImageService<FeedbackImageEntity,
            FeedbackImageAddModel, 
            FeedbackImageItemModel>
        feedbackImageService
        ): IFeedbackService
{
    private async Task InvalidateProductCacheAsync(Guid productId)
    {
        await redisService.RemoveAsync($"product:{productId}:en");
        await redisService.RemoveAsync($"product:{productId}:uk");
        await redisService.RemoveByPrefixAsync("products:");
    }

    public async Task AddFeedback(FeedbackAddUpdateModel model, CancellationToken ct)
    {
        var entity = mapper.Map<FeedbackEntity>(model);
        entity.UserId = await authService.GetUserIdAsync();
        entity.CreatedAt = DateTime.UtcNow;
        await context.Feedbacks.AddAsync(entity, ct);
        await context.SaveChangesAsync(ct);

        if (model.Images is { Count: > 0 })
        {
            await feedbackImageService.AddAllImages(
                entity.Id,
                model.Images.Select(f => new FeedbackImageAddModel() { file = f }).ToList(),
                ct);
        }

        var feedback = await context.Feedbacks
            .Where(x => x.Id == entity.Id && !x.IsDeleted)
            .ProjectTo<FeedbackItemModel>(mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (feedback != null)
        {
            await redisService.SetAsync($"feedback:{feedback.Id}", feedback, TimeSpan.FromMinutes(10));
        }

        await InvalidateProductCacheAsync(entity.ProductId);
    }

    public async Task UpdateFeedback(Guid id, FeedbackAddUpdateModel model, CancellationToken ct)
    {
        var userId = await authService.GetUserIdAsync();
        var entity = await context.Feedbacks.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity == null)
        {
            throw new Exception("Feedback not found");
        }

        if (entity.UserId != userId)
        {
            throw new UnauthorizedAccessException("You can only edit your own feedback");
        }

        mapper.Map(model, entity);
        entity.UpdatedAt = DateTime.UtcNow;

        if (model.Images is { Count: > 0 })
        {
            await feedbackImageService.UpdateAllImages(
                id,
                model.Images.Select(f => new FeedbackImageAddModel() { file = f }).ToList(),
                ct);
        }

        await context.SaveChangesAsync(ct);

        var feedback = await context.Feedbacks
            .Where(x => x.Id == id && !x.IsDeleted)
            .ProjectTo<FeedbackItemModel>(mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (feedback != null)
        {
            await redisService.SetAsync($"feedback:{id}", feedback, TimeSpan.FromMinutes(10));
        }

        await InvalidateProductCacheAsync(entity.ProductId);
    }

    public async Task RemoveFeedback(Guid id, CancellationToken ct)
    {
        var userId = await authService.GetUserIdAsync();
        var entity = await context.Feedbacks.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity == null)
        {
            throw new Exception("Feedback not found");
        }

        var isAdmin = await context.UserRoles
            .AnyAsync(ur => ur.UserId == userId && ur.Role.Name == "Admin", ct);

        if (entity.UserId != userId && !isAdmin)
        {
            throw new UnauthorizedAccessException("You can only delete your own feedback");
        }

        entity.IsDeleted = true;
        await feedbackImageService.DeleteAllImages(id, ct);
        await context.SaveChangesAsync(ct);
        await redisService.RemoveAsync($"feedback:{id}");
        await InvalidateProductCacheAsync(entity.ProductId);
    }

    public async Task RemoveAllFeedbacks(CancellationToken ct)
    {
        var feedbacks = await context.Feedbacks.Where(x => !x.IsDeleted).ToListAsync(ct);
        foreach (var feedback in feedbacks)
        {
            feedback.IsDeleted = true;
            await feedbackImageService.DeleteAllImages(feedback.Id, ct);
            await redisService.RemoveAsync($"feedback:{feedback.Id}");
        }

        await context.SaveChangesAsync(ct);
        await redisService.RemoveByPrefixAsync("product:");
        await redisService.RemoveByPrefixAsync("products:");
    }

    public async Task<IEnumerable<FeedbackItemModel>> GetAllFeedbacksByProductId(Guid productId, CancellationToken ct)
    {
        var feedbacks = await context.Feedbacks
            .Where(x => x.ProductId == productId && !x.IsDeleted)
            .OrderByDescending(x => x.CreatedAt)
            .ProjectTo<FeedbackItemModel>(mapper.ConfigurationProvider)
            .ToListAsync(ct);

        return feedbacks;
    }

    public async Task<FeedbackItemModel> GetFeedbackById(Guid id, CancellationToken ct)
    {
        string key = $"feedback:{id}";
        var cache = await redisService.GetAsync<FeedbackItemModel>(key);
        if (cache != null) { return cache; }

        var feedback = await context.Feedbacks
            .Where(x => x.Id == id && !x.IsDeleted)
            .ProjectTo<FeedbackItemModel>(mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct)
            ?? throw new Exception("Feedback not found");

        await redisService.SetAsync(key, feedback, TimeSpan.FromMinutes(10));
        return feedback;
    }
}