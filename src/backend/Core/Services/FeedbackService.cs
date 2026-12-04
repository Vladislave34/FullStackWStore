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
    public async Task AddFeedback(FeedbackAddUpdateModel model,  CancellationToken ct)
    {
        var entity = mapper.Map<FeedbackEntity>(model);
        entity.UserId = await authService.GetUserIdAsync();
        await context.Feedbacks.AddAsync(entity, ct);
        await context.SaveChangesAsync(ct);
        
        if (model.Images.Any())
        {
            await feedbackImageService.AddAllImages(entity.Id, model.Images.Select(f=>new FeedbackImageAddModel(){file = f}).ToList(), ct);
        }
        var feedback =  mapper.Map<FeedbackItemModel>(entity);
        await redisService.SetAsync($"feedback:{feedback.Id}", feedback, TimeSpan.FromMinutes(10));
        
    }

    public async Task UpdateFeedback(Guid id, FeedbackAddUpdateModel model,  CancellationToken ct)
    {
        var entity = await context.Feedbacks.FirstOrDefaultAsync(x=>x.Id == id && !x.IsDeleted, ct);
        if (entity == null)
        {
            throw new Exception("Feedback not found");
        }
        mapper.Map(model, entity);
        await feedbackImageService.UpdateAllImages(id,
            model.Images.Select(f => new FeedbackImageAddModel() { file = f }).ToList(), ct);
        await context.SaveChangesAsync(ct);
        var feedback = mapper.Map<FeedbackItemModel>(entity);
        await redisService.SetAsync($"feedback:{id}", feedback, TimeSpan.FromMinutes(10));
        
        
    }

    public async Task RemoveFeedback(Guid id,  CancellationToken ct)
    {
        var entity = await context.Feedbacks.FirstOrDefaultAsync(x=>x.Id == id && !x.IsDeleted, ct);
        if (entity == null)
        {
            throw new Exception("Feedback not found");
        }
        entity.IsDeleted = true;
        await feedbackImageService.DeleteAllImages(id, ct);
        await context.SaveChangesAsync(ct);

    }

    public async Task RemoveAllFeedbacks(CancellationToken ct)
    {
        var feedbacks = await context.Feedbacks.Where(x=>!x.IsDeleted).ToListAsync(ct);
        foreach (var feedback in feedbacks)
        {
            feedback.IsDeleted = true;
            await feedbackImageService.DeleteAllImages(feedback.Id, ct);
            await redisService.RemoveAsync($"feedback:{feedback.Id}");
        }
        await context.SaveChangesAsync(ct);
        
    }

    public async Task<IEnumerable<FeedbackItemModel>> GetAllFeedbacksByProductId(Guid productId,  CancellationToken ct)
    {
        
        
        
        var feedbacks = await context.Feedbacks
            .Include(x=>x.User)
            .Where(x=>x.ProductId == productId)
            .ProjectTo<FeedbackItemModel>(mapper.ConfigurationProvider)
            .ToListAsync(ct);
        
        return feedbacks;
            
    }

    public async Task<FeedbackItemModel> GetFeedbackById(Guid id,  CancellationToken ct)
    {
        string key = $"feedback:{id}";
        var cache = await redisService.GetAsync<FeedbackItemModel>(key);
        if(cache != null){return cache;}
        
        var entity = await context.Feedbacks.FirstOrDefaultAsync(x=>x.Id == id && !x.IsDeleted, ct);

        var feedback = mapper.Map<FeedbackItemModel>(entity);
        await redisService.SetAsync(key, feedback, TimeSpan.FromMinutes(10));
        return feedback;


    }
}