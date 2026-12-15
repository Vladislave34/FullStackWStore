using FluentValidation;

namespace Core.Validators;

public static class ValidationContextKeys
{
    public const string EntityId = "EntityId";
    public const string IsUpdate = "IsUpdate";
    public const string CurrentUserId = "CurrentUserId";

    public static Guid? GetEntityId<T>(ValidationContext<T> context) =>
        context.RootContextData.TryGetValue(EntityId, out var val) && val is Guid id && id != Guid.Empty
            ? id
            : null;

    public static bool GetIsUpdate<T>(ValidationContext<T> context) =>
        context.RootContextData.TryGetValue(IsUpdate, out var val) && val is bool isUpdate && isUpdate;
}
