using Core.Interfaces;
using Core.Models.Feedback;
using Core.Models.ProductVariant;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[ApiController]
[Route("api/[controller]/[action]")]
[Authorize]
public class FeedbackController(IFeedbackService feedbackService) : ControllerBase
{
    [HttpGet("{productId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFeedbacksByProduct(Guid productId,  CancellationToken ct)
    {
        var variants = await feedbackService.GetAllFeedbacksByProductId(productId, ct);
        return Ok(variants);
    }

    [HttpGet("{id}")]
   
    public async Task<IActionResult> GetFeedbackById(Guid id,  CancellationToken ct)
    {
        var variant = await feedbackService.GetFeedbackById(id, ct);
        return Ok(variant);
    }

    [HttpPost]
    
    public async Task<IActionResult> AddFeedback([FromForm] FeedbackAddUpdateModel model,  CancellationToken ct)
    {
        await feedbackService.AddFeedback(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateFeedback(Guid id, [FromForm] FeedbackAddUpdateModel model, CancellationToken ct)
    {
        await feedbackService.UpdateFeedback(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteFeedback(Guid id,  CancellationToken ct)
    {
        await feedbackService.RemoveFeedback(id, ct);
        return Ok();
    }

    [HttpDelete]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RemoveAllFeedbacks(CancellationToken ct)
    {
        await feedbackService.RemoveAllFeedbacks(ct);
        return Ok();
    }
}