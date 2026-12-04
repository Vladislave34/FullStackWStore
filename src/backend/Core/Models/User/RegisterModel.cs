using Microsoft.AspNetCore.Http;

namespace Core.Models.User;

public sealed record RegisterModel
{
    public string FirstName { get; init; } = null!;
    
    public string LastName { get; init; } = null!;
    
    public IFormFile Image { get; init; } = null!;

    public string UserName { get; init; } = null!;

    public string Email { get; init; } = null!;

    public string Password { get; init; } = null!;
}

