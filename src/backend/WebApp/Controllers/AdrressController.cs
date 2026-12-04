using Core.Interfaces;
using Core.Models.Product.Adrress;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
[Authorize]
public class AddressController(IAddressService addressService) : ControllerBase
{
    [HttpGet]
    
    public async Task<IActionResult> GetAddressesByUser(CancellationToken ct)
    {
        var items = await addressService.GetAddressByUser(ct);
        return Ok(items);
    }

    [HttpPost]
    public async Task<IActionResult> AddAddress(AddressAddUpdateModel model, CancellationToken ct)
    {
        await addressService.AddAddress(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateAddress(Guid id, AddressAddUpdateModel model, CancellationToken ct)
    {
        await addressService.UpdateAdrress(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAddress(Guid id, CancellationToken ct)
    {
        await addressService.DeleteAdrress(id, ct);
        return Ok();
    }
    
}