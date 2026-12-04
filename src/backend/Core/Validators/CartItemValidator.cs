using Core.Models.CartItem;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class CartItemValidator : AbstractValidator<CartItemAddUpdateModel>
{
    public CartItemValidator(AppStoreContext context)
    {
        RuleFor(x => x.CartId).NotEmpty()
            .WithMessage("Cart Id cannot be null or empty.")
            .MustAsync(async (cartId, ct) =>
                await context.Carts.AnyAsync(x=>x.Id == cartId && !x.IsDeleted, ct))
            .WithMessage("Cart not found.");
        RuleFor(x => x.ProductVariantId).NotEmpty()
            .WithMessage("Product Variant Id cannot be null or empty.")
            .MustAsync(async (productVariantId, ct) =>
                await context.ProductVariants.AnyAsync(x=>x.Id == productVariantId && !x.IsDeleted, ct))
            .WithMessage("Product Variant not found.");
        RuleFor(x => x.Price).NotEmpty()
            .WithMessage("Price cannot be null or empty.");
        RuleFor(x => x.Quantity).NotEmpty()
            .WithMessage("Quantity cannot be null or empty.");
    }
}