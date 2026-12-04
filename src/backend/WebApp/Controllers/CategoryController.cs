using Core.Interfaces;
using Core.Models.Category;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]

[Authorize(Roles = "Admin")]
public class CategoryController(ICategoryService categoryService): ControllerBase
{
    private string Lang =>
        Request.Headers["Accept-Language"].FirstOrDefault() ?? "en";

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var list = await categoryService.GetAllCategories(Lang, ct);
        return Ok(list);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(Guid id,  CancellationToken ct)
    {
        var entity = await categoryService.GetCategoryById(id, Lang, ct);
        return Ok(entity);
    }

    [HttpPost]
    public async Task<IActionResult> AddCategory([FromForm] CategoryAddUpdateModel model,  CancellationToken ct)
    {
        await categoryService.AddCategory(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCategory(Guid id, [FromForm] CategoryAddUpdateModel model,   CancellationToken ct)
    {
        await categoryService.UpdateCategory(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveCategory(Guid id,  CancellationToken ct)
    {
        await categoryService.RemoveCategory(id, ct);
        return Ok();
    }

    [HttpDelete]
    public async Task<IActionResult> RemoveAllCategories(CancellationToken ct)
    {
        await categoryService.RemoveAllCategories(ct);
        return Ok();
    }
    

}