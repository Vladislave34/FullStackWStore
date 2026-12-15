using Core.Models.User;
using FluentValidation;

namespace Core.Validators;

public class RefreshTokenRequestValidator : AbstractValidator<RefreshTokenRequestModel>
{
    public RefreshTokenRequestValidator()
    {
        RuleFor(x => x.RefreshToken)
            .NotEmpty().WithMessage("RefreshToken is required.");
    }
}
