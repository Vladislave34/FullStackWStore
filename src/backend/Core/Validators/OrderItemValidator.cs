using Core.Models.OrderItem;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class OrderItemValidator : AbstractValidator<OrderItemAddUpdateModel>
{
    public OrderItemValidator(AppStoreContext context)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.OrderId)
            .NotEmpty().WithMessage("OrderId is required.")
            .MustAsync(async (orderId, ct) =>
                await context.Orders.AnyAsync(x => x.Id == orderId && !x.IsDeleted, ct))
            .WithMessage("Order not found.");

        RuleFor(x => x.ProductVariantId)
            .NotEmpty().WithMessage("ProductVariantId is required.")
            .MustAsync(async (productVariantId, ct) =>
                await context.ProductVariants.AnyAsync(
                    x => x.Id == productVariantId && !x.IsDeleted && !x.Product.IsDeleted, ct))
            .WithMessage("Product Variant not found.");

        RuleFor(x => x.Quantity)
            .GreaterThan(0).WithMessage("Quantity must be greater than zero.")
            .LessThanOrEqualTo(1000).WithMessage("Quantity cannot exceed 1000.");

        RuleFor(x => x.Price)
            .GreaterThan(0).WithMessage("Price must be greater than zero.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var exists = await context.OrderItems.AnyAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);
                if (!exists)
                {
                    ctx.AddFailure("OrderItem", "Order item not found.");
                }
            });
    }
}
