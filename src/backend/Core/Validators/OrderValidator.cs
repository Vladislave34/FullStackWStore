using Core.Interfaces;
using Core.Models.Order;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class OrderValidator : AbstractValidator<OrderAddUpdateModel>
{
    public OrderValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(order => order.AddressId)
            .NotEmpty().WithMessage("Address id is required.")
            .MustAsync(async (_, addressId, ctx, ct) =>
            {
                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                return await context.Adrresses.AnyAsync(
                    x => x.Id == addressId && !x.IsDeleted && x.UserId == userId, ct);
            })
            .WithMessage("Address not found.");

        RuleFor(order => order.PaymentId)
            .NotEmpty().WithMessage("Payment id is required.")
            .MustAsync(async (_, paymentId, ctx, ct) =>
            {
                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                return await context.Payments.AnyAsync(
                    x => x.Id == paymentId && !x.IsDeleted && x.UserId == userId, ct);
            })
            .WithMessage("Payment not found.");

        RuleFor(order => order.CartItemIds)
            .NotNull().WithMessage("CartItemIds is required.")
            .NotEmpty().WithMessage("CartItemIds is required.")
            .MustAsync(async (_, cartItemIds, ctx, ct) =>
            {
                var distinctIds = cartItemIds.Where(id => id != Guid.Empty).Distinct().ToList();
                if (distinctIds.Count == 0 || distinctIds.Count != cartItemIds.Distinct().Count())
                    return false;

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                var validCount = await context.CartItems.CountAsync(
                    x => distinctIds.Contains(x.Id)
                         && !x.IsDeleted
                         && !x.Cart.IsDeleted
                         && x.Cart.UserId == userId
                         && x.Quantity > 0
                         && !x.ProductVariant.IsDeleted
                         && !x.ProductVariant.Product.IsDeleted
                         && !x.ProductVariant.Product.Store.IsDeleted,
                    ct);

                return validCount == distinctIds.Count;
            })
            .WithMessage("CartItems not found.");
    }
}
