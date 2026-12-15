using Core.Models.Size;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class SizeValidator : AbstractValidator<SizeAddUpdateModel>
{
    public SizeValidator(AppStoreContext context)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(50).WithMessage("The size name cannot exceed 50 characters.")
            .MustAsync(async (_, name, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = name.Trim().ToLower();
                return !await context.Sizes.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Name.ToLower() == normalized, ct);
            })
            .WithMessage("The size already exists.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var exists = await context.Sizes.AnyAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);
                if (!exists)
                {
                    ctx.AddFailure("Size", "Size not found.");
                }
            });
    }
}
