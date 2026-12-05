using Core.Models.Feedback;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class FeedbackValidator : AbstractValidator<FeedbackAddUpdateModel>
{
    public FeedbackValidator(AppStoreContext context)
    {
        RuleFor(feedback => feedback.Text)
            .NotEmpty().WithMessage("Text cannot be empty")
            .MaximumLength(2000).WithMessage("Text cannot exceed 2000 characters");
        RuleFor(feedback => feedback.Rating)
            .InclusiveBetween(1, 5).WithMessage("Rating must be between 1 and 5");
        RuleFor(feedback => feedback.ProductId)
            .NotEmpty().WithMessage("ProductId cannot be empty")
            .MustAsync(async (productId, ct) =>
                await context.Products.AnyAsync(x => x.Id == productId && !x.IsDeleted, ct))
            .WithMessage("Product not found");
    }
}