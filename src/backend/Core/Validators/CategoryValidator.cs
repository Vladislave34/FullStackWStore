using Core.Models.Category;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class CategoryValidator : AbstractValidator<CategoryAddUpdateModel>
{
    public  CategoryValidator(AppStoreContext context, Guid? excludeId = null)
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(100).WithMessage("The name cannot exceed 100 characters.")
            .MustAsync(async (name, ct) =>
                !await context.Categories.AnyAsync(x =>
                    (!excludeId.HasValue || x.Id != excludeId) &&
                    x.Name.ToLower() == name.ToLower().Trim(), ct));
        RuleFor(x => x.NameUk)
            .NotEmpty().WithMessage("NameUk is required")
            .MaximumLength(100).WithMessage("The name cannot exceed 100 characters.")
            .MustAsync(async (nameUk, ct) =>
                !await context.Categories.AnyAsync(x =>
                    (!excludeId.HasValue || x.Id != excludeId) &&
                    x.NameUk.ToLower() == nameUk.ToLower().Trim(), ct));
    }
}