using Core.Validators;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace WebApplication1.Filters;

public class ValidationFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        if (!context.ModelState.IsValid)
        {
            var modelStateErrors = context.ModelState
                .Where(kvp => kvp.Value is { Errors.Count: > 0 })
                .ToDictionary(
                    kvp => kvp.Key,
                    kvp => kvp.Value!.Errors
                        .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? "Invalid value." : e.ErrorMessage)
                        .ToArray());

            context.Result = new BadRequestObjectResult(new
            {
                status = 400,
                isValid = false,
                errors = modelStateErrors
            });
            return;
        }

        var entityId = ExtractEntityId(context);
        var method = context.HttpContext.Request.Method;
        var isUpdate = HttpMethods.IsPut(method) || HttpMethods.IsPatch(method);

        foreach (var parameter in context.ActionDescriptor.Parameters)
        {
            if (parameter.ParameterType == typeof(CancellationToken))
                continue;

            var validatorType = typeof(IValidator<>).MakeGenericType(parameter.ParameterType);
            if (context.HttpContext.RequestServices.GetService(validatorType) is not IValidator validator)
                continue;

            if (!context.ActionArguments.TryGetValue(parameter.Name, out var argument) || argument == null)
            {
                context.Result = new BadRequestObjectResult(new
                {
                    status = 400,
                    isValid = false,
                    errors = new Dictionary<string, string[]>
                    {
                        [parameter.Name] = ["Request body is required."]
                    }
                });
                return;
            }

            var validationContext = new ValidationContext<object>(argument);
            validationContext.RootContextData[ValidationContextKeys.IsUpdate] = isUpdate;
            if (entityId.HasValue)
                validationContext.RootContextData[ValidationContextKeys.EntityId] = entityId.Value;

            var validationResult = await validator.ValidateAsync(validationContext, context.HttpContext.RequestAborted);

            if (!validationResult.IsValid)
            {
                var errorDict = validationResult.Errors
                    .GroupBy(e => e.PropertyName)
                    .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).ToArray());

                context.Result = new BadRequestObjectResult(new
                {
                    status = 400,
                    isValid = false,
                    errors = errorDict
                });
                return;
            }
        }

        await next();
    }

    private static Guid? ExtractEntityId(ActionExecutingContext context)
    {
        foreach (var kvp in context.ActionArguments)
        {
            if (kvp.Key.Equals("id", StringComparison.OrdinalIgnoreCase) && kvp.Value is Guid guid && guid != Guid.Empty)
                return guid;
        }

        if (context.RouteData.Values.TryGetValue("id", out var routeVal)
            && routeVal != null
            && Guid.TryParse(routeVal.ToString(), out var routeGuid)
            && routeGuid != Guid.Empty)
        {
            return routeGuid;
        }

        return null;
    }
}
