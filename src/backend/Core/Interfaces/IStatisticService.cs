using Core.Models.Product.Statistics;

namespace Core.Interfaces;

public interface IStatisticService
{
    Task<ICollection<StatisticIncomeRequest>> GetStatistics(int days, CancellationToken ct);
    Task<ICollection<StatisticIncomeByCategoryRequest>> GetStatisticsByCategory(CancellationToken ct);
}