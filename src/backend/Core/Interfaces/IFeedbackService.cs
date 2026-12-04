using Core.Models.Feedback;

namespace Core.Interfaces;

public interface IFeedbackService
{
    Task AddFeedback(FeedbackAddUpdateModel model,  CancellationToken ct);
    Task UpdateFeedback(Guid id, FeedbackAddUpdateModel model,  CancellationToken ct);
    Task RemoveFeedback(Guid id,  CancellationToken ct);
    
    Task RemoveAllFeedbacks(CancellationToken ct);
    
    Task<IEnumerable<FeedbackItemModel>> GetAllFeedbacksByProductId(Guid productId,  CancellationToken ct);
    
    Task<FeedbackItemModel> GetFeedbackById(Guid id,  CancellationToken ct);
}