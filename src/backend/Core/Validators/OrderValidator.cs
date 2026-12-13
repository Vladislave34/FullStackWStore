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
        RuleFor(order => order.AddressId)
            .Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("Address id is required")
            .MustAsync(async (addressId, ct) =>
            {
                var userId = await authService.GetUserIdAsync();
                return await context.Adrresses.AnyAsync(
                    x => x.Id == addressId && !x.IsDeleted && x.UserId == userId, ct);
            })
            .WithMessage("Address not found");

        RuleFor(order => order.PaymentId)
            .Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("Payment id is required")
            .MustAsync(async (paymentId, ct) =>
            {
                var userId = await authService.GetUserIdAsync();
                return await context.Payments.AnyAsync(
                    x => x.Id == paymentId && !x.IsDeleted && x.UserId == userId, ct);
            })
            .WithMessage("Payment not found");

        RuleFor(order => order.CartItemIds)
            .Cascade(CascadeMode.Stop)
            .NotNull().WithMessage("CartItemIds is required")
            .NotEmpty().WithMessage("CartItemIds is required")
            .MustAsync(async (cartItemIds, ct) =>
            {
                var distinctIds = cartItemIds.Where(id => id != Guid.Empty).Distinct().ToList();
                if (distinctIds.Count == 0 || distinctIds.Count != cartItemIds.Distinct().Count())
                    return false;

                var userId = await authService.GetUserIdAsync();
                var validCount = await context.CartItems.CountAsync(
                    x => distinctIds.Contains(x.Id)
                         && !x.IsDeleted
                         && !x.Cart.IsDeleted
                         && x.Cart.UserId == userId
                         && x.Quantity > 0
                         && !x.ProductVariant.IsDeleted
                         && !x.ProductVariant.Product.IsDeleted,
                    ct);

                return validCount == distinctIds.Count;
            })
            .WithMessage("CartItems not found");
    }
}