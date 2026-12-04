using Core.Models.Product;
using Core.Models.ProductVariant;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class ProductVariantValidator : AbstractValidator<ProductVariantAddUpdateModel>
{
    public ProductVariantValidator(AppStoreContext context)
    {
        RuleFor(x => x.ProductId)
            .NotEmpty().WithMessage("Product Id is required")
            .MustAsync(async (productId, ct) =>
                await context.Products.AnyAsync(x => x.Id == productId && !x.IsDeleted, ct)
                ).WithMessage("Product doesn't exist");
        RuleFor(x => x.ColorId)
            .NotEmpty().WithMessage("Color Id is required")
            .MustAsync(async (colorId, ct) =>
                await context.Colors.AnyAsync(x => x.Id == colorId && !x.IsDeleted, ct)
            ).WithMessage("Color doesn't exist");
        RuleFor(x => x.SizeId)
            .NotEmpty().WithMessage("Size Id is required")
            .MustAsync(async (sizeId, ct) =>
                await context.Sizes.AnyAsync(x => x.Id == sizeId && !x.IsDeleted, ct)
            ).WithMessage("Size doesn't exist");
        RuleFor(product => product.Price)
            .NotEmpty().WithMessage("Price is required");
        RuleFor(product => product.SaleId)
            .MustAsync(async (saleId, ct) =>
                saleId is null || await context.Sales.AnyAsync(x => x.Id == saleId && !x.IsDeleted, ct))
            .WithMessage("Sale doesn't exist");

    }
}