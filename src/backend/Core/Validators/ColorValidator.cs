using Core.Models.Color;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class ColorValidator : AbstractValidator<ColorAddUpdateModel>
{
    public ColorValidator(AppStoreContext context)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(100).WithMessage("The color name cannot exceed 100 characters.")
            .MustAsync(async (_, name, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = name.Trim().ToLower();
                return !await context.Colors.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Name.ToLower() == normalized, ct);
            })
            .WithMessage("The color name already exists.");

        RuleFor(x => x.NameUk)
            .NotEmpty().WithMessage("NameUk is required.")
            .MaximumLength(100).WithMessage("The color name (uk) cannot exceed 100 characters.")
            .MustAsync(async (_, nameUk, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = nameUk.Trim().ToLower();
                return !await context.Colors.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.NameUk.ToLower() == normalized, ct);
            })
            .WithMessage("The color name (uk) already exists.");

        RuleFor(x => x.Hex)
            .NotEmpty().WithMessage("Hex is required.")
            .Matches(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$").WithMessage("The color hex format is invalid.")
            .MustAsync(async (_, hex, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = hex.Trim().ToLower();
                return !await context.Colors.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Hex.ToLower() == normalized, ct);
            })
            .WithMessage("The color hex already exists.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var exists = await context.Colors.AnyAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);
                if (!exists)
                {
                    ctx.AddFailure("Color", "Color not found.");
                }
            });
    }
}
