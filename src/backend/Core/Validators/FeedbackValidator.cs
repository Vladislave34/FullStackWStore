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
            .NotEmpty().WithMessage("Text cannot be empty");
        RuleFor(feedback => feedback.Rating)
            .NotEmpty().WithMessage("Rating cannot be empty");
        RuleFor(feedback => feedback.ProductId)
            .NotEmpty().WithMessage("ProductId cannot be empty")
            .MustAsync(async (productId, ct) =>
                await context.Products.AnyAsync(x => x.Id == productId && !x.IsDeleted, ct))
            .WithMessage("Product not found");
    }
}