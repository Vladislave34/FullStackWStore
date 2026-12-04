using Core.Interfaces;
using Core.Models.Cart;
using Core.Models.CartItem;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
[Authorize]
public class CartController(ICartService cartService) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetCarts(CancellationToken ct)
    {
        var list = await cartService.GetAllCarts(ct);
        return Ok(list);
    }

    [HttpGet]
    public async Task<IActionResult> GetCartById(Guid id,  CancellationToken ct)
    {
        var entity = await cartService.GetCartById(id, ct);
        return Ok(entity);
    }

    [HttpPost]
    public async Task<IActionResult> AddCart(CancellationToken ct)
    {
        var id = await cartService.AddCart(ct);
        return Ok(id);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCart(Guid id, CartAddUpdateModel model, CancellationToken ct)
    {
        await cartService.UpdateCart(id, model, ct);
        return Ok();
    }

    [HttpDelete]
    public async Task<IActionResult> RemoveCart(Guid id,  CancellationToken ct)
    {
        await cartService.RemoveCart(id, ct);
        return Ok();
    }

    [HttpDelete]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RemoveAllCarts(CancellationToken ct)
    {
        await cartService.RemoveAllCarts(ct);
        return Ok();
    }

    [HttpGet]
    public async Task<IActionResult> HasCart(CancellationToken ct)
    {
        bool hasCart = await cartService.HasCart(ct);
        return Ok(hasCart);
    }

    [HttpGet]
    public async Task<IActionResult> GetCartByUser(CancellationToken ct)
    {
        var item = await cartService.GetCartItemByUser(ct);
        return Ok(item);
    }
}