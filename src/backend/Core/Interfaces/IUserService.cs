using Core.Models.Search;
using Core.Models.User;

namespace Core.Interfaces;

public interface IUserService
{
    Task<UserItemModel> GetUserProfileAsync(CancellationToken ct);
    Task<bool> ForgotPasswordAsync(ForgotPasswordModel model, CancellationToken ct);
    Task<bool> ResetPasswordAsync(ResetPasswordModel model, CancellationToken ct);
    Task<AuthResponseModel> EditProfileAsync(EditProfileModel model, CancellationToken ct);
    
    Task<AuthResponseModel> Register(RegisterModel model, CancellationToken ct);
    Task<AuthResponseModel> Login(LoginModel model, CancellationToken ct);
    Task LinkTelegram(LinkTelegramModel model, CancellationToken ct);
    
    Task<UserItemModel> GetUserById(Guid userId, CancellationToken ct);
    
}