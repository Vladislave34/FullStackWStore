using Core.Interfaces;
using Core.Models.ProductVariant;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class ProductVariantValidator : AbstractValidator<ProductVariantAddUpdateModel>
{
    public ProductVariantValidator(AppStoreContext context, IAuthService authService)
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.ProductId)
            .NotEmpty().WithMessage("Product Id is required.")
            .CustomAsync(async (productId, ctx, ct) =>
            {
                var product = await context.Products
                    .AsNoTracking()
                    .Include(p => p.Store)
                    .FirstOrDefaultAsync(x => x.Id == productId && !x.IsDeleted, ct);

                if (product is null || product.Store.IsDeleted)
                {
                    ctx.AddFailure("ProductId", "Product doesn't exist.");
                    return;
                }

                var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                if (product.Store.OwnerId != userId && !await ValidationHelpers.IsAdminAsync(context, userId, ct))
                {
                    ctx.AddFailure("ProductId", "You do not have permission to modify variants for this product.");
                }
            });

        RuleFor(x => x.ColorId)
            .NotEmpty().WithMessage("Color Id is required.")
            .MustAsync(async (colorId, ct) =>
                await context.Colors.AnyAsync(x => x.Id == colorId && !x.IsDeleted, ct))
            .WithMessage("Color doesn't exist.");

        RuleFor(x => x.SizeId)
            .NotEmpty().WithMessage("Size Id is required.")
            .MustAsync(async (sizeId, ct) =>
                await context.Sizes.AnyAsync(x => x.Id == sizeId && !x.IsDeleted, ct))
            .WithMessage("Size doesn't exist.");

        RuleFor(x => x.Price)
            .GreaterThan(0).WithMessage("Price must be greater than zero.");

        When(x => x.SaleId.HasValue, () =>
        {
            RuleFor(x => x.SaleId)
                .Must(saleId => saleId != Guid.Empty).WithMessage("Sale Id cannot be empty.")
                .MustAsync(async (saleId, ct) =>
                    await context.Sales.AnyAsync(x => x.Id == saleId!.Value && !x.IsDeleted, ct))
                .WithMessage("Sale doesn't exist.");
        });

        When(x => x.Images != null, () =>
        {
            RuleForEach(x => x.Images)
                .Must(ValidationHelpers.IsValidImageFile)
                .WithMessage("Invalid image file or file exceeds 10 MB.");
        });

        RuleFor(x => x)
            .CustomAsync(async (model, ctx, ct) =>
            {
                var entityId = ValidationContextKeys.GetEntityId(ctx);
                var isUpdate = ValidationContextKeys.GetIsUpdate(ctx);

                if (isUpdate && entityId.HasValue)
                {
                    var existingVariant = await context.ProductVariants
                        .AsNoTracking()
                        .Include(v => v.Product)
                            .ThenInclude(p => p.Store)
                        .FirstOrDefaultAsync(v => v.Id == entityId.Value && !v.IsDeleted, ct);

                    if (existingVariant is null)
                    {
                        ctx.AddFailure("ProductVariant", "ProductVariant not found.");
                        return;
                    }

                    var userId = await ValidationHelpers.GetCachedUserIdAsync(ctx, authService);
                    if (existingVariant.Product.Store.OwnerId != userId
                        && !await ValidationHelpers.IsAdminAsync(context, userId, ct))
                    {
                        ctx.AddFailure("ProductVariant", "You do not have permission to update this product variant.");
                        return;
                    }
                }

                if (model.ProductId != Guid.Empty && model.ColorId != Guid.Empty && model.SizeId != Guid.Empty)
                {
                    var duplicateExists = await context.ProductVariants.AnyAsync(
                        v => !v.IsDeleted
                             && (!entityId.HasValue || v.Id != entityId.Value)
                             && v.ProductId == model.ProductId
                             && v.ColorId == model.ColorId
                             && v.SizeId == model.SizeId,
                        ct);

                    if (duplicateExists)
                    {
                        ctx.AddFailure("ProductVariant", "A variant with this color and size already exists for this product.");
                    }
                }
            });
    }
}
