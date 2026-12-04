using Core.Models.Size;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class SizeValidator : AbstractValidator<SizeAddUpdateModel>
{
    public SizeValidator(AppStoreContext context, Guid? excludeId = null)
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MustAsync(async (name, ct) =>
                !await context.Sizes.AnyAsync(x => 
                    (!excludeId.HasValue || x.Id != excludeId.Value) 
                    && x.Name.ToLower() == name.ToLower(), ct
                )).WithMessage("The size already exists.");
    }
}