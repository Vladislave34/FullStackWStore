using Core.Models.Product.Adrress;
using Domain;
using FluentValidation;

namespace Core.Validators;

public class AddressValidator : AbstractValidator<AddressAddUpdateModel>
{
    public AddressValidator()
    {
        RuleFor(address => address.Country)
            .NotEmpty().WithMessage("Country is required")
            .MaximumLength(100).WithMessage("Country cannot exceed 100 characters.");
        RuleFor(address => address.City)
            .NotEmpty().WithMessage("City is required")
            .MaximumLength(100).WithMessage("City cannot exceed 100 characters.");
        RuleFor(address => address.Street)
            .NotEmpty().WithMessage("Street is required")
            .MaximumLength(100).WithMessage("Street cannot exceed 100 characters.");
        RuleFor(address => address.HouseNumber)
            .NotEmpty().WithMessage("HouseNumber is required")
            .MaximumLength(100).WithMessage("HouseNumber cannot exceed 100 characters.");
    }
}