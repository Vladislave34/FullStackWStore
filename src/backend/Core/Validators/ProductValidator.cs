using Core.Interfaces;
using Core.Models.Product;
using Domain;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Core.Validators;

public class ProductValidator : AbstractValidator<ProductAddUpdateModel>
{
    
    private readonly IAuthService  authService;
    public ProductValidator(AppStoreContext context, IAuthService _authService, Guid? excludeId = null)
    {
        authService = _authService;
        var userId = authService.GetUserIdAsync().Result;
        
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(100).WithMessage("The product name cannot exceed 100 characters.")
            .MustAsync(async  (name, ct) => 
                !await context.Products.AnyAsync(x=>
                    (!excludeId.HasValue || x.Id != excludeId.Value)
                    && x.Name.ToLower() == name.ToLower().Trim(), ct)
                ).WithMessage("The product name already exists.");
        RuleFor(x => x.NameUk)
            .NotEmpty().WithMessage("NameUk is required")
            .MaximumLength(100).WithMessage("The product nameUk cannot exceed 100 characters.")
            .MustAsync(async  (nameUk, ct) => 
                !await context.Products.AnyAsync(x=>
                    (!excludeId.HasValue || x.Id != excludeId.Value)
                    && x.NameUk.ToLower() == nameUk.ToLower().Trim(), ct)
            ).WithMessage("The product nameUk already exists.");
        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Description is required")
            .MaximumLength(100).WithMessage("Description cannot exceed 100 characters.")
            .MustAsync(async  (description, ct) => 
                !await context.Products.AnyAsync(x=>
                    (!excludeId.HasValue || x.Id != excludeId.Value)
                    && x.Description.ToLower() == description.ToLower().Trim(), ct)
            ).WithMessage("Description already exists.");
        RuleFor(x => x.DescriptionUk)
            .NotEmpty().WithMessage("DescriptionUk is required")
            .MaximumLength(100).WithMessage("DescriptionUk cannot exceed 100 characters.")
            .MustAsync(async  (descriptionUk, ct) => 
                !await context.Products.AnyAsync(x=>
                    (!excludeId.HasValue || x.Id != excludeId.Value)
                    && x.DescriptionUk.ToLower() == descriptionUk.ToLower().Trim(), ct)
            ).WithMessage("DescriptionUk already exists.");
        RuleFor(product => product.CategoryId)
            .NotEmpty().WithMessage("CategoryId is required")
            .MustAsync(async (categoryId, ct) =>
                await context.Categories.AnyAsync(x => x.Id == categoryId && !x.IsDeleted, ct))
            .WithMessage("The category doesn't exist.");
        RuleFor(product => product.GenderId)
            .NotEmpty().WithMessage("GenderId is required")
            .MustAsync(async (genderId, ct) =>
                await context.Genders.AnyAsync(x => x.Id == genderId && !x.IsDeleted, ct))
            .WithMessage("The gender doesn't exist.");
        RuleFor(product => product.StoreId)
            .NotEmpty().WithMessage("StoreId is required")
            .MustAsync(async (storeId, ct) =>
                await context.Stores.AnyAsync(x => x.Id == storeId && !x.IsDeleted, ct))
            .WithMessage("The store doesn't exist.")
            .MustAsync(async (storeId, ct) =>
                await context.Stores.AnyAsync(x => x.Id == storeId && !x.IsDeleted && x.OwnerId == userId, ct)
                ).WithMessage("The store is not your.");
            ;

    }
}