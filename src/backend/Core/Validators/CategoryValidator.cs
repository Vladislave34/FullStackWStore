using Core.Models.Category;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class CategoryValidator : AbstractValidator<CategoryAddUpdateModel>
{
    public CategoryValidator(AppStoreContext context)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(100).WithMessage("The category name cannot exceed 100 characters.")
            .MustAsync(async (_, name, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = name.Trim().ToLower();
                return !await context.Categories.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Name.ToLower() == normalized, ct);
            })
            .WithMessage("The category name already exists.");

        RuleFor(x => x.NameUk)
            .NotEmpty().WithMessage("NameUk is required.")
            .MaximumLength(100).WithMessage("The category name (uk) cannot exceed 100 characters.")
            .MustAsync(async (_, nameUk, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = nameUk.Trim().ToLower();
                return !await context.Categories.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.NameUk.ToLower() == normalized, ct);
            })
            .WithMessage("The category name (uk) already exists.");

        RuleFor(x => x.Image)
            .Custom((image, ctx) =>
            {
                var isUpdate = ValidationContextKeys.GetIsUpdate(ctx);
                if (!isUpdate && image is null)
                {
                    ctx.AddFailure("Image", "Image is required.");
                    return;
                }

                if (image is not null && !ValidationHelpers.IsValidImageFile(image))
                {
                    ctx.AddFailure("Image", "Invalid image file or file exceeds 10 MB.");
                }
            });

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var exists = await context.Categories.AnyAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);
                if (!exists)
                {
                    ctx.AddFailure("Category", "Category not found.");
                }
            });
    }
}
