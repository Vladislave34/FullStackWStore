using Core.Interfaces;
using Core.Models.Store;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[ApiController]
[Route("api/[controller]/[action]")]
[Authorize]
public class StoreController(IStoreService storeService) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetStores(CancellationToken ct)
    {
        var stores = await storeService.GetAllStores(ct);
        return Ok(stores);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetStoreById(Guid id,  CancellationToken ct)
    {
        var store = await storeService.GetStoreById(id, ct);
        return Ok(store);
    }
    [HttpGet]
    [Authorize(Roles = "Admin,StoreOwner")]
    public async Task<IActionResult> GetStoreByUserId(CancellationToken ct)
    {
        var store = await storeService.GetStoreByUserId(ct);
        return Ok(store);
    }

    [HttpPost]
    
    public async Task<IActionResult> AddStore([FromForm] StoreAddUpdateModel model,  CancellationToken ct)
    {
        var res = await storeService.AddStore(model, ct);
        return Ok(res);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,StoreOwner")]
    public async Task<IActionResult> UpdateStore(Guid id, [FromForm] StoreAddUpdateModel model,   CancellationToken ct)
    {
        await storeService.UpdateStore(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin,StoreOwner")]
    public async Task<IActionResult> DeleteStore(Guid id,  CancellationToken ct)
    {
        await storeService.RemoveStore(id, ct);
        return Ok();
    }

    [HttpDelete]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> RemoveAllStores(CancellationToken ct)
    {
        await storeService.RemoveAllStores(ct);
        return Ok();
    }
    
    

}