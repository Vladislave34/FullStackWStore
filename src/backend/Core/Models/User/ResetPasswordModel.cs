namespace Core.Models.User;

public sealed record ResetPasswordModel
{
    public string Email { get; init; } = String.Empty;
    public string Token { get; init; } = String.Empty;
    public string NewPassword { get; init; } = String.Empty;
    public string ConfirmNewPassword { get; init; } = String.Empty;
}