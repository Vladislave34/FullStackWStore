using Core.Interfaces;
using Core.Models.Feedback;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class FeedbackValidator : AbstractValidator<FeedbackAddUpdateModel>
{
    public FeedbackValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(feedback => feedback.Text)
            .NotEmpty().WithMessage("Text cannot be empty.")
            .MaximumLength(2000).WithMessage("Text cannot exceed 2000 characters.");

        RuleFor(feedback => feedback.Rating)
            .InclusiveBetween(1, 5).WithMessage("Rating must be between 1 and 5.");

        RuleFor(feedback => feedback.ProductId)
            .NotEmpty().WithMessage("ProductId cannot be empty.")
            .MustAsync(async (productId, ct) =>
                await context.Products.AnyAsync(x => x.Id == productId && !x.IsDeleted, ct))
            .WithMessage("Product not found.");

        When(x => x.Images != null, () =>
        {
            RuleForEach(x => x.Images)
                .Must(ValidationHelpers.IsValidImageFile)
                .WithMessage("Invalid image file or file exceeds 10 MB.");
        });

        RuleFor(x => x)
            .CustomAsync(async (model, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var feedback = await context.Feedbacks
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);

                if (feedback is null)
                {
                    ctx.AddFailure("Feedback", "Feedback not found.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (feedback.UserId != userId)
                {
                    ctx.AddFailure("Feedback", "You can only edit your own feedback.");
                    return;
                }

                if (model.ProductId != Guid.Empty && model.ProductId != feedback.ProductId)
                {
                    ctx.AddFailure("ProductId", "Cannot change ProductId when updating feedback.");
                }
            });
    }
}
