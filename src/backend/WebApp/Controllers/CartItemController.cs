using Core.Interfaces;
using Core.Models.CartItem;
using Core.Models.Category;
using Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
[Authorize]
public class CartItemController(ICartItemService cartItemService) : ControllerBase
{
    
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetCartItems(CancellationToken ct)
    {
        var list = await cartItemService.GetAllCartItems(ct);
        return Ok(list);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetCartItemById(Guid id, CancellationToken ct)
    {
        var entity = await cartItemService.GetCartItemById(id, ct);
        return Ok(entity);
    }

    [HttpPost]
    
    public async Task<IActionResult> AddCartItem(CartItemAddUpdateModel model, CancellationToken ct)
    {
        await cartItemService.AddCartItem(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCartItem(Guid id, CartItemAddUpdateModel model,  CancellationToken ct)
    {
        await cartItemService.UpdateCartItem(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveCartItem(Guid id, CancellationToken ct)
    {
        await cartItemService.RemoveCartItem(id, ct);
        return Ok();
    }

    [HttpDelete]
    public async Task<IActionResult> RemoveAllCartItems(CancellationToken ct)
    {
        await cartItemService.RemoveAllCartItems(ct);
        return Ok();
    }

    [HttpGet]
    public async Task<IActionResult> GetAllCartItemsByUser(CancellationToken ct)
    {
        var list = await cartItemService.GetCartItemsByUser(ct);
        return Ok(list);
    }

    

}