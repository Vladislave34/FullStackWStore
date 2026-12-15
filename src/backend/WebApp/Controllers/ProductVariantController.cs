using Core.Interfaces;
using Core.Models.ProductVariant;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[ApiController]
[Route("api/[controller]/[action]")]
[Authorize(Roles = "StoreOwner,Admin")]
public class ProductVariantController(IProductVariantServices productVariantServices) : ControllerBase
{
    [HttpGet("{productId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetProductVariants(Guid productId,  CancellationToken ct)
    {
        var variants = await productVariantServices.GetAllProductVariantsByProductId(productId, ct);
        return Ok(variants);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProductVariantById(Guid id,  CancellationToken ct)
    {
        var variant = await productVariantServices.GetProductVariantById(id, ct);
        return Ok(variant);
    }

    [HttpPost]
    
    public async Task<IActionResult> AddProductVariant([FromForm] ProductVariantAddUpdateModel model,  CancellationToken ct)
    {
        await productVariantServices.AddProductVariant(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProductVariant(Guid id, [FromForm] ProductVariantAddUpdateModel model, CancellationToken ct)
    {
        await productVariantServices.UpdateProductVariant(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProductVariant(Guid id,  CancellationToken ct)
    {
        await productVariantServices.RemoveProductVariant(id, ct);
        return Ok();
    }

    [HttpDelete]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RemoveAllProductVariants(CancellationToken ct)
    {
        await productVariantServices.RemoveAllProductVariants(ct);
        return Ok();
    }
}