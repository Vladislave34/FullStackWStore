using Microsoft.AspNetCore.Http;

namespace Core.Models.User;

public sealed record EditProfileModel
{
    public string? FirstName { get; init; } 
    public string? LastName { get; init; }
    public IFormFile? Image { get; init; }
    public string? UserName { get; init; }
    
}