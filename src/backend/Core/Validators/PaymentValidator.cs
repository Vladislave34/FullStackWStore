using Bogus;
using Core.Models.Product.Payment;
using Domain;
using FluentValidation;

namespace Core.Validators;

public class PaymentValidator : AbstractValidator<PaymentAddUpdateModel>
{
    public PaymentValidator()
    {
        RuleFor(x => x.Number).NotEmpty().WithMessage("Number is required");
        RuleFor(x=>x.CVV).NotEmpty().WithMessage("CVV is required");
        RuleFor(x=>x.Date).NotEmpty().WithMessage("Date is required");
        RuleFor(x=>x.OwnerName).NotEmpty().WithMessage("OwnerName is required");
        RuleFor(x=>x.PaymentSystem).NotEmpty().WithMessage("PaymentSystem is required");
    }
}