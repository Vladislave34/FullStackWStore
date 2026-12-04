using System.Text.Json.Serialization;

namespace Core.Models.User;

public sealed record GoogleUserModel
{
    [JsonPropertyName("id")]
    public string GogoleId { get; init; } = string.Empty;
    [JsonPropertyName("email")]
    public string Email { get; init; } = string.Empty;
    [JsonPropertyName("user_name")]
    public string UserName { get; init; } = string.Empty;

    [JsonPropertyName("given_name")]
    public string FirstName { get; init; } = string.Empty;
    [JsonPropertyName("family_name")]
    public string LastName { get; init; } = string.Empty;
    [JsonPropertyName("picture")]
    public string Picture { get; init; } = string.Empty;
}