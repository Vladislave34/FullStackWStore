using Core.Interfaces;
using Core.Models.Store;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class StoreValidator : AbstractValidator<StoreAddUpdateModel>
{
    public StoreValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(100).WithMessage("The store name cannot exceed 100 characters.")
            .MustAsync(async (_, name, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = name.Trim().ToLower();
                return !await context.Stores.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Name.ToLower() == normalized, ct);
            })
            .WithMessage("The store name already exists.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Description is required.")
            .MaximumLength(2000).WithMessage("Description cannot exceed 2000 characters.");

        When(x => x.Images != null, () =>
        {
            RuleForEach(x => x.Images)
                .Must(ValidationHelpers.IsValidImageFile)
                .WithMessage("Invalid image file or file exceeds 10 MB.");
        });

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var store = await context.Stores
                    .AsNoTracking()
                    .FirstOrDefaultAsync(s => s.Id == entityId.Value && !s.IsDeleted, ct);

                if (store is null)
                {
                    ctx.AddFailure("Store", "Store not found.");
                    return;
                }

                var currentUserId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (store.OwnerId != currentUserId && !await ValidationHelpers.IsAdminAsync(context, currentUserId, ct))
                {
                    ctx.AddFailure("Store", "You are not the owner of this store.");
                }
            });
    }
}
