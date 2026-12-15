using Core.Interfaces;
using Core.Models.CartItem;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class CartItemValidator : AbstractValidator<CartItemAddUpdateModel>
{
    public CartItemValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.CartId)
            .NotEmpty().WithMessage("Cart Id cannot be null or empty.")
            .MustAsync(async (_, cartId, ctx, ct) =>
            {
                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                return await context.Carts.AnyAsync(
                    x => x.Id == cartId && !x.IsDeleted && x.UserId == userId, ct);
            })
            .WithMessage("Cart not found.");

        RuleFor(x => x.ProductVariantId)
            .NotEmpty().WithMessage("Product Variant Id cannot be null or empty.")
            .MustAsync(async (productVariantId, ct) =>
                await context.ProductVariants.AnyAsync(
                    x => x.Id == productVariantId
                         && !x.IsDeleted
                         && !x.Product.IsDeleted
                         && !x.Product.Store.IsDeleted, ct))
            .WithMessage("Product Variant not found.");

        RuleFor(x => x.Price)
            .GreaterThan(0).WithMessage("Price must be greater than zero.");

        RuleFor(x => x.Quantity)
            .GreaterThan(0).WithMessage("Quantity must be greater than zero.")
            .LessThanOrEqualTo(1000).WithMessage("Quantity cannot exceed 1000.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var cartItem = await context.CartItems
                    .AsNoTracking()
                    .Include(x => x.Cart)
                    .FirstOrDefaultAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);

                if (cartItem is null)
                {
                    ctx.AddFailure("CartItem", "Cart item not found.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (cartItem.Cart == null || cartItem.Cart.IsDeleted || cartItem.Cart.UserId != userId)
                {
                    ctx.AddFailure("CartItem", "You do not have permission to update this cart item.");
                }
            });
    }
}
