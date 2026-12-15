using Core.Models.User;
using FluentValidation;

namespace Core.Validators;

public class GoogleLoginRequestValidator : AbstractValidator<GoogleLoginRequestModel>
{
    public GoogleLoginRequestValidator()
    {
        RuleFor(x => x.IdToken)
            .NotEmpty().WithMessage("IdToken is required.");
    }
}
