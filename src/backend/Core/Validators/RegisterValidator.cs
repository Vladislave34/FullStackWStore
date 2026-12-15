using Core.Models.User;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class RegisterValidator : AbstractValidator<RegisterModel>
{
    public RegisterValidator(AppStoreContext context)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required.")
            .MaximumLength(50).WithMessage("First name must not exceed 50 characters.")
            .Matches(ValidationHelpers.NameRegex).WithMessage("First name contains invalid characters.");

        RuleFor(x => x.LastName)
            .NotEmpty().WithMessage("Last name is required.")
            .MaximumLength(50).WithMessage("Last name must not exceed 50 characters.")
            .Matches(ValidationHelpers.NameRegex).WithMessage("Last name contains invalid characters.");

        RuleFor(x => x.Image)
            .NotNull().WithMessage("Image is required.")
            .Must(ValidationHelpers.IsValidImageFile).WithMessage("Invalid image file or file exceeds 10 MB.");

        RuleFor(x => x.UserName)
            .NotEmpty().WithMessage("Username is required.")
            .Length(3, 30).WithMessage("Username must be between 3 and 30 characters.")
            .Matches(@"^[a-zA-Z0-9_.]+$").WithMessage("Username can only contain letters, digits, underscores and dots.")
            .MustAsync(async (username, ct) =>
            {
                var normalized = username.Trim().ToLower();
                return !await context.Users.AnyAsync(
                    x => x.UserName != null && x.UserName.ToLower() == normalized, ct);
            })
            .WithMessage("Username already exists.");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required.")
            .EmailAddress().WithMessage("Invalid email format.")
            .MaximumLength(256).WithMessage("Email must not exceed 256 characters.")
            .MustAsync(async (email, ct) =>
            {
                var normalized = email.Trim().ToLower();
                return !await context.Users.AnyAsync(
                    x => x.Email != null && x.Email.ToLower() == normalized, ct);
            })
            .WithMessage("Email already exists.");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required.")
            .MinimumLength(8).WithMessage("Password must be at least 8 characters long.")
            .Matches(@"[A-Z]").WithMessage("Password must contain at least one uppercase letter.")
            .Matches(@"[a-z]").WithMessage("Password must contain at least one lowercase letter.")
            .Matches(@"[0-9]").WithMessage("Password must contain at least one digit.")
            .Matches(@"[\W_]").WithMessage("Password must contain at least one special character.");
    }
}
