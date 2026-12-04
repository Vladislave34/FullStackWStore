namespace Core.Models.User;

public sealed record LoginModel
{
    /// <summary>
    /// Електронна пошта користувача
    /// </summary>
    /// <example>ostapchuk_vladyslav@gymnasia21.lutsk.ua</example>
    public string Email { get; init; } = null!;
    /// <summary>
    /// Пароль користувача
    /// </summary>
    /// <example>Admin123</example>
    public string Password { get; init; } = null!;
}