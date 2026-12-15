using Core.Interfaces;
using Core.Models.Product;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class ProductValidator : AbstractValidator<ProductAddUpdateModel>
{
    public ProductValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(100).WithMessage("The product name cannot exceed 100 characters.")
            .MustAsync(async (_, name, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = name.Trim().ToLower();
                return !await context.Products.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.Name.ToLower() == normalized, ct);
            })
            .WithMessage("The product name already exists.");

        RuleFor(x => x.NameUk)
            .NotEmpty().WithMessage("NameUk is required.")
            .MaximumLength(100).WithMessage("The product nameUk cannot exceed 100 characters.")
            .MustAsync(async (_, nameUk, ctx, ct) =>
            {
                var excludeId = ValidationContextKeys.GetEntityId(ctx);
                var normalized = nameUk.Trim().ToLower();
                return !await context.Products.AnyAsync(x =>
                    !x.IsDeleted &&
                    (!excludeId.HasValue || x.Id != excludeId.Value) &&
                    x.NameUk.ToLower() == normalized, ct);
            })
            .WithMessage("The product nameUk already exists.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Description is required.")
            .MaximumLength(2000).WithMessage("Description cannot exceed 2000 characters.");

        RuleFor(x => x.DescriptionUk)
            .NotEmpty().WithMessage("DescriptionUk is required.")
            .MaximumLength(2000).WithMessage("DescriptionUk cannot exceed 2000 characters.");

        RuleFor(product => product.CategoryId)
            .NotEmpty().WithMessage("CategoryId is required.")
            .MustAsync(async (categoryId, ct) =>
                await context.Categories.AnyAsync(x => x.Id == categoryId && !x.IsDeleted, ct))
            .WithMessage("The category doesn't exist.");

        RuleFor(product => product.GenderId)
            .NotEmpty().WithMessage("GenderId is required.")
            .MustAsync(async (genderId, ct) =>
                await context.Genders.AnyAsync(x => x.Id == genderId && !x.IsDeleted, ct))
            .WithMessage("The gender doesn't exist.");

        RuleFor(product => product.StoreId)
            .NotEmpty().WithMessage("StoreId is required.")
            .CustomAsync(async (storeId, ctx, ct) =>
            {
                var store = await context.Stores
                    .AsNoTracking()
                    .FirstOrDefaultAsync(x => x.Id == storeId && !x.IsDeleted, ct);

                if (store is null)
                {
                    ctx.AddFailure("StoreId", "The store doesn't exist.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (store.OwnerId != userId && !await ValidationHelpers.IsAdminAsync(context, userId, ct))
                {
                    ctx.AddFailure("StoreId", "The store is not yours.");
                }
            });

        RuleFor(x => x)
            .CustomAsync(async (_, ctx, ct) =>
            {
                if (!ValidationContextKeys.GetIsUpdate(ctx))
                    return;

                var entityId = ValidationContextKeys.GetEntityId(ctx);
                if (!entityId.HasValue)
                    return;

                var product = await context.Products
                    .AsNoTracking()
                    .Include(x => x.Store)
                    .FirstOrDefaultAsync(x => x.Id == entityId.Value && !x.IsDeleted, ct);

                if (product is null)
                {
                    ctx.AddFailure("Product", "Product not found.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (product.Store.OwnerId != userId && !await ValidationHelpers.IsAdminAsync(context, userId, ct))
                {
                    ctx.AddFailure("Product", "This product is not owned by the user.");
                }
            });
    }
}
