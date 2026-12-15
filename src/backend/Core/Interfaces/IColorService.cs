using Core.Models.Color;

namespace Core.Interfaces;

public interface IColorService
{
    Task AddColor(ColorAddUpdateModel model, CancellationToken ct);
    Task UpdateColor(Guid id, ColorAddUpdateModel model, CancellationToken ct);
    Task RemoveColor(Guid id, CancellationToken ct);
    Task RemoveAllColors(CancellationToken ct);
    
    Task<IEnumerable<ColorItemModel>> GetAllColors(string lang, CancellationToken ct);
    
    Task<ColorItemModel> GetColorById(Guid id, string lang, CancellationToken ct);
}