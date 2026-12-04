using Core.Models.Color;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class ColorValidator : AbstractValidator<ColorAddUpdateModel>
{
    public ColorValidator(AppStoreContext context, Guid? excludeId = null)
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(100).WithMessage("The color name cannot exceed 100 characters.")
            .MustAsync(async (name, ct) =>
                !await context.Colors.AnyAsync(x =>
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Name.ToLower() == name.ToLower().Trim(), ct))
            .WithMessage("The color name already exists.");
        RuleFor(x => x.NameUk)
            .NotEmpty().WithMessage("NameUk is required")
            .MaximumLength(100).WithMessage("The color name cannot exceed 100 characters.")
            .MustAsync(async (name, ct) =>
                !await context.Colors.AnyAsync(x =>
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.NameUk.ToLower() == name.ToLower().Trim(), ct))
            .WithMessage("The color name(uk) already exists.");
        RuleFor(x => x.Hex)
            .NotEmpty().WithMessage("Hex is required")
            .Matches(@"^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$").WithMessage("The color hex format is invalid.")
            .MustAsync(async (hex, ct) =>
                !await context.Colors.AnyAsync(x =>
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Hex.ToLower() == hex.ToLower().Trim(), ct))
            .WithMessage("The color hex already exists.");



    }
}