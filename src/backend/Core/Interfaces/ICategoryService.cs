using Core.Models.Category;

namespace Core.Interfaces;

public interface ICategoryService
{
    Task AddCategory(CategoryAddUpdateModel model, CancellationToken ct);
    Task UpdateCategory(Guid id, CategoryAddUpdateModel model, CancellationToken ct);
    Task RemoveCategory(Guid id, CancellationToken ct);
    Task RemoveAllCategories(CancellationToken ct);
    
    Task<IEnumerable<CategoryItemModel>> GetAllCategories(string lang, CancellationToken ct);
    
    Task<CategoryItemModel> GetCategoryById(Guid id, string lang, CancellationToken ct);
}