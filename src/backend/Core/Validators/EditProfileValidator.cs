using Core.Models.User;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class EditProfileValidator : AbstractValidator<EditProfileModel>
{
    public EditProfileValidator(AppStoreContext context)
    {
        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required.")
            .MaximumLength(50).WithMessage("First name must not exceed 50 characters.")
            .Matches(@"^[a-zA-Zа-яА-ЯіІїЇєЄ'\-\s]+$").WithMessage("First name contains invalid characters.");

        RuleFor(x => x.LastName)
            .NotEmpty().WithMessage("Last name is required.")
            .MaximumLength(50).WithMessage("Last name must not exceed 50 characters.")
            .Matches(@"^[a-zA-Zа-яА-ЯіІїЇєЄ'\-\s]+$").WithMessage("Last name contains invalid characters.");
        RuleFor(x => x.UserName)
            .NotEmpty().WithMessage("Username is required.")
            .Length(3, 30).WithMessage("Username must be between 3 and 30 characters.")
            .Matches(@"^[a-zA-Z0-9_.]+$").WithMessage("Username can only contain letters, digits, underscores and dots.")
            .MustAsync(async (username, ct) =>
                !await context.Users.AnyAsync(x => x.UserName == username, ct)
            ).WithMessage("Username already exists.");
    }
}