using Core.Interfaces;
using Core.Models.User;
using Domain.Entities.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
public class UserController
    (UserManager<UserEntity> userManager, IUserService userService,
    IJwtTokenService jwtTokenService,  IGoogleAuthService googleAuthService,
    IAuthService authService
    ) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Login([FromBody] LoginModel model, CancellationToken ct)
    {
        
        var response = await userService.Login(model, ct);
        return Ok(response);
        
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> Register([FromForm] RegisterModel model, CancellationToken ct)
    {
        
        var response = await userService.Register(model, ct);
        return Ok(response);
    }

    [HttpPost]
    [Authorize]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> EditProfile([FromForm] EditProfileModel model,  CancellationToken ct)
    {
        var response = await userService.EditProfileAsync(model, ct);
        return Ok(response); 
    }
    
    [HttpPost]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenRequestModel model,  CancellationToken ct)
    {
        try
        {
            var response = await jwtTokenService.RefreshTokenAsync(model.RefreshToken);
            return Ok(response);
        }
        catch (UnauthorizedAccessException)
        {
            return Unauthorized("Invalid or expired refresh token");
        }
    }
    
    [HttpPost]
    public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequestModel model,  CancellationToken ct)
    {
        var result = await googleAuthService.LoginByGoogleAsync(model.IdToken, ct);
        if (result == null)
            return BadRequest(new { Status = 400, Errors = new { Email = "Помилка реєстрації" } });

        return Ok(result); 
    }

    [HttpPost]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordModel model,  CancellationToken ct)
    {
        bool res = await userService.ForgotPasswordAsync(model, ct);
        if (res)
        {
            return Ok();
        }
        else
        {
            return BadRequest(new
            {
                Status = 400,
                IsValid = false,
                Errors = new { Email = "Користувача з такою поштою не існує" }
            });
        } 
    }

    [HttpPost]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordModel model,  CancellationToken ct)
    {
        var isTry = await userService.ResetPasswordAsync(model, ct);
        if (!isTry)
        {
            return BadRequest(new
            {
                Status = 400,
                IsValid = false,
                Errors = new { Email = "Невірні дані для відновлення паролю" }
            });
        }
        return Ok();
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetUser(CancellationToken ct)
    {
        var user = await userService.GetUserProfileAsync(ct);
        return Ok(user);
    }
    [HttpGet("{userId}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetUserById(CancellationToken ct)
    {
        var user = await userService.GetUserProfileAsync(ct);
        return Ok(user);
    }
    
    [HttpPost("link-telegram")]
    [Authorize]
    public async Task<IActionResult> LinkTelegram([FromBody] LinkTelegramModel model,  CancellationToken ct)
    {
        
        await userService.LinkTelegram(model, ct);
        return Ok();
    }
    
    
        
}