using Core.Models.Order;
using Domain;
using Domain.Entities.Constants;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class UpdateOrderStatusValidator : AbstractValidator<UpdateOrderStatusModel>
{
    public UpdateOrderStatusValidator(AppStoreContext context)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Status)
            .NotEmpty().WithMessage("Status is required.")
            .Must(status =>
                !int.TryParse(status, out _)
                && Enum.TryParse<OrderStatus>(status, ignoreCase: true, out var parsed)
                && Enum.IsDefined(parsed))
            .WithMessage("Invalid order status.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var order = await context.Orders
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);

                if (order is null)
                {
                    ctx.AddFailure("Order", "Order not found.");
                    return;
                }

                if (order.Status is OrderStatus.Cancelled or OrderStatus.Delivered)
                {
                    ctx.AddFailure("Status", "Cannot update a cancelled or delivered order.");
                }
            });
    }
}
