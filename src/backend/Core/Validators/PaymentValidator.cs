using Core.Interfaces;
using Core.Models.Product.Payment;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class PaymentValidator : AbstractValidator<PaymentAddUpdateModel>
{
    public PaymentValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Number)
            .NotEmpty().WithMessage("Number is required.")
            .Must(ValidationHelpers.IsValidCardNumber).WithMessage("Invalid card number format.");

        RuleFor(x => x.CVV)
            .NotEmpty().WithMessage("CVV is required.")
            .Matches(@"^\d{3,4}$").WithMessage("CVV must contain 3 or 4 digits.");

        RuleFor(x => x.Date)
            .NotEmpty().WithMessage("Date is required.")
            .Matches(@"^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$").WithMessage("Date must be in MM/YY or MM/YYYY format.")
            .Must(ValidationHelpers.IsValidCardExpiry).WithMessage("Card is expired.");

        RuleFor(x => x.OwnerName)
            .NotEmpty().WithMessage("OwnerName is required.")
            .MaximumLength(100).WithMessage("OwnerName cannot exceed 100 characters.");

        RuleFor(x => x.PaymentSystem)
            .NotEmpty().WithMessage("PaymentSystem is required.")
            .MaximumLength(50).WithMessage("PaymentSystem cannot exceed 50 characters.");

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var payment = await context.Payments
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);

                if (payment is null)
                {
                    ctx.AddFailure("Payment", "Payment card not found.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (payment.UserId != userId)
                {
                    ctx.AddFailure("Payment", "You do not have permission to update this payment card.");
                }
            });
    }
}
