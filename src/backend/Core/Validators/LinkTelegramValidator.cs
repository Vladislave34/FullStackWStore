using Core.Models.User;
using FluentValidation;

namespace Core.Validators;

public class LinkTelegramValidator : AbstractValidator<LinkTelegramModel>
{
    public LinkTelegramValidator()
    {
        RuleFor(x => x.ChatId)
            .NotEqual(0).WithMessage("ChatId is required.");
    }
}
