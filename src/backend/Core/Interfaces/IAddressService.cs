using Core.Models.Product.Adrress;

namespace Core.Interfaces;

public interface IAddressService
{
    Task AddAddress(AddressAddUpdateModel model, CancellationToken ct);
    Task<ICollection<AddressItemModel>> GetAddressByUser(CancellationToken ct);

    Task UpdateAdrress(Guid id, AddressAddUpdateModel model, CancellationToken ct);
    Task DeleteAdrress(Guid id, CancellationToken ct);
}