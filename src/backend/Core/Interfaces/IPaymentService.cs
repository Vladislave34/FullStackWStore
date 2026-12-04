using System.Security.Claims;
using Core.Models.Product.Payment;

namespace Core.Interfaces;

public interface IPaymentService
{
    Task AddCard(PaymentAddUpdateModel model, CancellationToken ct);
    Task UpdateCard(Guid id, PaymentAddUpdateModel model, CancellationToken ct);
    Task<ICollection<PaymentItemModel>> GetCardByUser(CancellationToken ct);
    
    Task DeleteCard(Guid id, CancellationToken ct);
}