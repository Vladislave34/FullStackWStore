using Core.Interfaces;
using Core.Models.Product.Adrress;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class AddressValidator : AbstractValidator<AddressAddUpdateModel>
{
    public AddressValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(address => address.Country)
            .NotEmpty().WithMessage("Country is required.")
            .MaximumLength(100).WithMessage("Country cannot exceed 100 characters.");

        RuleFor(address => address.City)
            .NotEmpty().WithMessage("City is required.")
            .MaximumLength(100).WithMessage("City cannot exceed 100 characters.");

        RuleFor(address => address.Street)
            .NotEmpty().WithMessage("Street is required.")
            .MaximumLength(100).WithMessage("Street cannot exceed 100 characters.");

        RuleFor(address => address.HouseNumber)
            .NotEmpty().WithMessage("HouseNumber is required.")
            .MaximumLength(100).WithMessage("HouseNumber cannot exceed 100 characters.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var address = await context.Adrresses
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);

                if (address is null)
                {
                    ctx.AddFailure("Address", "Address not found.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (address.UserId != userId)
                {
                    ctx.AddFailure("Address", "You do not have permission to update this address.");
                }
            });
    }
}
