using Core.Interfaces;
using Core.Models.Store;
using Domain;
using FluentValidation;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public class StoreValidator : AbstractValidator<StoreAddUpdateModel>
{
    private readonly IAuthService  authService;
    public StoreValidator(AppStoreContext context,  IAuthService _authService,  Guid? excludeId = null)
    {
        authService = _authService;
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MustAsync(async  (name, ct) => 
                !await context.Stores.AnyAsync(x=>
                    (!excludeId.HasValue || x.Id != excludeId.Value)
                    && x.Name.ToLower() == name.ToLower().Trim(), ct)
            ).WithMessage("The product name already exists.");
        RuleFor(x => x.Description).NotEmpty().WithMessage("Description is required");
        When(x => excludeId.HasValue, () =>
        {
            RuleFor(x => x)
                .MustAsync(async (model, ct) =>
                {
                    var store = await context.Stores
                        .AsNoTracking()
                        .FirstOrDefaultAsync(s => s.Id == excludeId.Value, ct);

                    if (store is null) return false; // або окреме правило на NotFound

                    var currentUserId = await authService.GetUserIdAsync();
                    return store.OwnerId == currentUserId;
                })
                .WithMessage("You are not the owner of this store.")
                .WithName("Store");
        });
    }
}