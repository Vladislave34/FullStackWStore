using Core.Interfaces;
using Core.Models.User;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class EditProfileValidator : AbstractValidator<EditProfileModel>
{
    public EditProfileValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        When(x => x.FirstName != null, () =>
        {
            RuleFor(x => x.FirstName)
                .NotEmpty().WithMessage("First name cannot be empty.")
                .MaximumLength(50).WithMessage("First name must not exceed 50 characters.")
                .Matches(ValidationHelpers.NameRegex).WithMessage("First name contains invalid characters.");
        });

        When(x => x.LastName != null, () =>
        {
            RuleFor(x => x.LastName)
                .NotEmpty().WithMessage("Last name cannot be empty.")
                .MaximumLength(50).WithMessage("Last name must not exceed 50 characters.")
                .Matches(ValidationHelpers.NameRegex).WithMessage("Last name contains invalid characters.");
        });

        When(x => x.UserName != null, () =>
        {
            RuleFor(x => x.UserName)
                .NotEmpty().WithMessage("Username cannot be empty.")
                .Length(3, 30).WithMessage("Username must be between 3 and 30 characters.")
                .Matches(@"^[a-zA-Z0-9_.]+$").WithMessage("Username can only contain letters, digits, underscores and dots.")
                .MustAsync(async (_, username, ctx, ct) =>
                {
                    var currentUserId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                    var normalized = username!.Trim().ToLower();
                    return !await context.Users.AnyAsync(
                        x => x.Id != currentUserId
                             && x.UserName != null
                             && x.UserName.ToLower() == normalized, ct);
                })
                .WithMessage("Username already exists.");
        });

        When(x => x.Image != null, () =>
        {
            RuleFor(x => x.Image)
                .Must(ValidationHelpers.IsValidImageFile)
                .WithMessage("Invalid image file or file exceeds 10 MB.");
        });
    }
}
