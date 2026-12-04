using Core.Interfaces;
using Core.Models.Product.Adrress;
using Core.Models.Product.Payment;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApplication1.Controlers;
[Route("api/[controller]/[action]")]
[ApiController]
[Authorize]

public class PaymentController(IPaymentService paymentService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetCardsByUser(CancellationToken ct)
    {
        var cards = await paymentService.GetCardByUser(ct);
        return Ok(cards);
    }

    [HttpPost]
    public async Task<IActionResult> AddCard(PaymentAddUpdateModel model, CancellationToken ct)
    {
        await paymentService.AddCard(model, ct);
        return Ok();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCard(Guid id, PaymentAddUpdateModel model, CancellationToken ct)
    {
        await paymentService.UpdateCard(id, model, ct);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCard(Guid id, CancellationToken ct)
    {
        await paymentService.DeleteCard(id, ct);
        return Ok();
    }
}