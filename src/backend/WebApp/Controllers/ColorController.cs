using Core.Interfaces;
using Core.Models.Color;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class ColorController(IColorService colorService) : ControllerBase
{
    private string Lang =>
        Request.Headers["Accept-Language"].FirstOrDefault() ?? "en";
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetColors(CancellationToken ct)
    {
        var list = await colorService.GetAllColors(Lang, ct);
        return Ok(list);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetColor(Guid id, CancellationToken ct)
    {
        var entity = await colorService.GetColorById(id, Lang, ct);
        return Ok(entity);
    }

    [HttpPost]
    public async Task<IActionResult> AddColor(ColorAddUpdateModel model, CancellationToken ct)
    {
        await colorService.AddColor(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateColor(Guid id, ColorAddUpdateModel model, CancellationToken ct)
    {
        await colorService.UpdateColor(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveColor(Guid id, CancellationToken ct)
    {
        await colorService.RemoveColor(id, ct);
        return Ok();
    }
    [HttpDelete]
    public async Task<IActionResult> RemoveAllColors(CancellationToken ct)
    {
        await colorService.RemoveAllColors(ct);
        return Ok();
    }
}