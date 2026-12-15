using System.Text.RegularExpressions;
using Core.Interfaces;
using Domain;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Core.Validators;

public static class ValidationHelpers
{
    public const long MaxImageSizeBytes = 10 * 1024 * 1024; // 10 MB

    public const string NameRegex = @"^[a-zA-Zа-яА-ЯіІїЇєЄґҐ'’\-\s]+$";

    private static readonly HashSet<string> AllowedImageExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif"
    };

    private static readonly Regex CardExpiryRegex = new(@"^(0[1-9]|1[0-2])\/(\d{2}|\d{4})$", RegexOptions.Compiled);

    public static async Task<Guid> GetCachedUserIdAsync<T>(
        ValidationContext<T> validationContext,
        IAuthService authService)
    {
        if (validationContext.RootContextData.TryGetValue(ValidationContextKeys.CurrentUserId, out var cached)
            && cached is Guid userId)
        {
            return userId;
        }

        var resolvedUserId = await authService.GetUserIdAsync();
        validationContext.RootContextData[ValidationContextKeys.CurrentUserId] = resolvedUserId;
        return resolvedUserId;
    }

    public static Task<bool> IsAdminAsync(AppStoreContext context, Guid userId, CancellationToken ct) =>
        context.UserRoles.AnyAsync(ur => ur.UserId == userId && ur.Role.Name == "Admin", ct);

    public static bool IsValidImageFile(IFormFile? file)
    {
        if (file == null || file.Length <= 0 || file.Length > MaxImageSizeBytes)
            return false;

        var hasValidContentType = !string.IsNullOrWhiteSpace(file.ContentType)
                                  && file.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase);

        var extension = Path.GetExtension(file.FileName);
        var hasValidExtension = !string.IsNullOrWhiteSpace(extension)
                                && AllowedImageExtensions.Contains(extension);

        return hasValidContentType || hasValidExtension;
    }

    public static bool IsValidCardNumber(string? number)
    {
        if (string.IsNullOrWhiteSpace(number))
            return false;

        var digitsOnly = number.Replace(" ", string.Empty).Replace("-", string.Empty);
        return digitsOnly.Length is >= 13 and <= 19 && digitsOnly.All(char.IsDigit);
    }

    public static bool IsValidCardExpiry(string? date)
    {
        if (string.IsNullOrWhiteSpace(date))
            return false;

        var match = CardExpiryRegex.Match(date.Trim());
        if (!match.Success)
            return false;

        var month = int.Parse(match.Groups[1].Value);
        var yearPart = match.Groups[2].Value;
        var year = yearPart.Length == 2 ? 2000 + int.Parse(yearPart) : int.Parse(yearPart);

        var now = DateTime.UtcNow;
        var expiryEnd = new DateTime(year, month, DateTime.DaysInMonth(year, month), 23, 59, 59, DateTimeKind.Utc);
        return expiryEnd >= now;
    }
}
