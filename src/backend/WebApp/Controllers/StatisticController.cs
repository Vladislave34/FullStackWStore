using Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
[Authorize(Roles = "StoreOwner,Admin")]
public class StatisticController(IStatisticService statisticService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetStatisticsByTime(int days, CancellationToken ct)
    {
        var res = await statisticService.GetStatistics(days, ct);
        return Ok(res);
    }

    [HttpGet]
    public async Task<IActionResult> GetStatisticsByCategory(CancellationToken ct)
    {
        var res = await statisticService.GetStatisticsByCategory(ct);
        return Ok(res);
    }
}