using Core.Interfaces;
using Core.Models.Size;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class SizeController(ISizeService sizeService)  : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetSizes(CancellationToken ct)
    {
        var list = await sizeService.GetAllSizes(ct);
        return Ok(list);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetSizeById(Guid id, CancellationToken ct)
    {
        var entity = await sizeService.GetSizeById(id, ct);
        return Ok(entity);
    }

    [HttpPost]
    public async Task<IActionResult> AddSize(SizeAddUpdateModel model, CancellationToken ct)
    {
        await sizeService.AddSize(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateSize(Guid id, SizeAddUpdateModel model, CancellationToken ct)
    {
        await sizeService.UpdateSize(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveSize(Guid id, CancellationToken ct)
    {
        await sizeService.RemoveSize(id, ct);
        return Ok();
    }

    [HttpDelete]
    public async Task<IActionResult> RemoveAllSizes(CancellationToken ct)
    {
        await sizeService.RemoveAllSizes(ct);
        return Ok();
    }
}