using Core.Interfaces;
using Core.Models.Cart;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class CartValidator : AbstractValidator<CartAddUpdateModel>
{
    public CartValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Cartitems)
            .NotNull().WithMessage("Cartitems is required.")
            .Must(ids => ids.All(id => id != Guid.Empty)).WithMessage("Cartitems cannot contain empty ids.")
            .MustAsync(async (_, ids, ctx, ct) =>
            {
                var distinctIds = ids.Distinct().ToList();
                if (distinctIds.Count == 0)
                    return true;

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                var validCount = await context.CartItems.CountAsync(
                    ci => distinctIds.Contains(ci.Id)
                          && !ci.IsDeleted
                          && !ci.Cart.IsDeleted
                          && ci.Cart.UserId == userId,
                    ct);

                return validCount == distinctIds.Count;
            })
            .WithMessage("One or more cart items were not found.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var cart = await context.Carts
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);

                if (cart is null)
                {
                    ctx.AddFailure("Cart", "Cart not found.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (cart.UserId != userId)
                {
                    ctx.AddFailure("Cart", "You do not have permission to update this cart.");
                }
            });
    }
}
