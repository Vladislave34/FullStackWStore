using Core.Models.Order;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using StackExchange.Redis;

namespace Core.Validators;

public class OrderValidator : AbstractValidator<OrderAddUpdateModel>
{
    public OrderValidator(AppStoreContext context)
    {
        RuleFor(order => order.AddressId)
            .NotEmpty().WithMessage("Address id is required")
            .MustAsync(async (addressId, ct) =>
                await context.Adrresses.AnyAsync(x => x.Id == addressId, ct))
            .WithMessage("Address not found");
        RuleFor(order=>order.PaymentId)
            .NotEmpty().WithMessage("Payment id is required")
            .MustAsync(async (paymentId, ct) =>
                await context.Payments.AnyAsync(x => x.Id == paymentId, ct))
            .WithMessage("Payment not found");
        RuleFor(order => order.CartItemIds)
            .NotEmpty().WithMessage("CartItemIds is required")
            .MustAsync(async (cartItemIds, ct) =>
                {
                    
                    foreach (var cartItemId in cartItemIds)
                    {
                        if (!await context.CartItems.AnyAsync(x => x.Id == cartItemId && !x.IsDeleted, ct))
                        {
                            return false;
                        }
                    }
                    return true;
                }
                ).WithMessage("CartItems not found");
            
    }
}