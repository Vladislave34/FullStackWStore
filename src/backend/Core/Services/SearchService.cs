using AutoMapper;
using Core.Interfaces;
using Core.Models.CartItem;
using Core.Models.Product;
using Domain;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Nest;

namespace Core.Services;

public class SearchService(IElasticClient elasticClient, IMapper mapper, AppStoreContext context) : ISearchService
{
    private const string Index = "products";
    

    public async Task IndexProductAsync(ProductEntity product)
    {
        var doc = mapper.Map<ProductSearchModel>(product);
        
        var response = await elasticClient.IndexAsync(doc,  idx => 
            idx.Index(Index).Id(product.Id)
            );
        if (!response.IsValid)
        {
            
            throw new Exception($"Не вдалося проіндексувати товар {product.Id}");
        }
    }
    public async Task ReindexAllAsync()
    {
        var products = await context.Products
            .Where(p => !p.IsDeleted)
            .Include(p => p.Variants.Where(x => !x.IsDeleted))
            .AsNoTracking()
            .ToListAsync();

        foreach (var product in products)
        {
            await IndexProductAsync(product);
        }
    }

    public async Task EnsureIndexCreatedAsync()
    {
        var existsResponse = await elasticClient.Indices.ExistsAsync(Index);
        if (existsResponse.Exists)
        {
            await elasticClient.MapAsync<ProductSearchModel>(m => m
                .Index(Index)
                .Properties(p => p
                    .Boolean(b => b.Name(n => n.HasSale))
                    .Date(d => d.Name(n => n.CreatedAt))
                    .Nested<ProductVariantSearchModel>(n => n
                        .Name(x => x.Variants)
                        .Properties(pp => pp
                            .Keyword(k => k.Name(v => v.ColorId))
                            .Keyword(k => k.Name(v => v.SizeId))
                            .Boolean(b => b.Name(v => v.HasSale))
                        )
                    )
                )
            );
            return;
        }

        var createResponse = await elasticClient.Indices.CreateAsync(Index, c => c
            .Map<ProductSearchModel>(m => m
                .AutoMap()
                .Properties(p => p
                    .Keyword(k => k.Name(n => n.Id))
                    .Keyword(k => k.Name(n => n.CategoryId))
                    .Keyword(k => k.Name(n => n.GenderId))
                    .Keyword(k => k.Name(n => n.StoreId))
                    .Boolean(b => b.Name(n => n.HasSale))
                    .Date(d => d.Name(n => n.CreatedAt))
                    .Nested<ProductVariantSearchModel>(n => n
                        .Name(x => x.Variants)
                        .Properties(pp => pp
                            .Keyword(k => k.Name(v => v.ColorId))
                            .Keyword(k => k.Name(v => v.SizeId))
                            .Boolean(b => b.Name(v => v.HasSale))
                        )
                    )
                )
            )
        );

        if (!createResponse.IsValid)
            throw new Exception($"Не вдалося створити індекс: {createResponse.DebugInformation}");
    }

    private static string[] GetSearchFields(string? lang)
    {
        var isUk = !string.IsNullOrEmpty(lang) && lang.StartsWith("uk", StringComparison.OrdinalIgnoreCase);
        return isUk
            ? new[] { "nameUk^3", "descriptionUk^1.5", "name^2", "description" }
            : new[] { "name^3", "description^1.5", "nameUk^2", "descriptionUk" };
    }

    private static QueryContainer BuildTextQuery(QueryContainerDescriptor<ProductSearchModel> q, string query, string? lang)
    {
        var fields = GetSearchFields(lang);
        return q.Bool(tb => tb
            .MinimumShouldMatch(1)
            .Should(
                s => s.MultiMatch(mm => mm
                    .Query(query)
                    .Fields(fields)
                    .Type(TextQueryType.BoolPrefix)),
                s => s.MultiMatch(mm => mm
                    .Query(query)
                    .Fields(fields)
                    .Fuzziness(Fuzziness.Auto))
            )
        );
    }

    public async Task<(List<Guid> Ids, int TotalCount)> SearchAsync(
        string query, string lang, Guid? storeId, Guid? categoryId, int pageNumber, int pageSize)
    {
        pageNumber = Math.Max(1, pageNumber);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var trimmedQuery = query?.Trim();

        var filters = new List<Func<QueryContainerDescriptor<ProductSearchModel>, QueryContainer>>();

        if (storeId.HasValue)
            filters.Add(f => f.Term(t => t
                .Field(p => p.StoreId)
                .Value(storeId.Value)));

        if (categoryId.HasValue)
            filters.Add(f => f.Term(t => t
                .Field(p => p.CategoryId)
                .Value(categoryId.Value)));

        var response = await elasticClient.SearchAsync<ProductSearchModel>(s => s
            .Index(Index)
            .From((pageNumber - 1) * pageSize)
            .Size(pageSize)
            .Query(q => q.Bool(b =>
            {
                b.Filter(filters.ToArray());

                if (!string.IsNullOrWhiteSpace(trimmedQuery))
                    b.Must(m => BuildTextQuery(m, trimmedQuery, lang));
                else
                    b.Must(m => m.MatchAll());

                return b;
            }))
            .Sort(so => string.IsNullOrWhiteSpace(trimmedQuery)
                ? so.Ascending(p => p.CreatedAt)
                : so.Descending(SortSpecialField.Score).Ascending(p => p.CreatedAt))
        );

        if (!response.IsValid)
            throw new Exception($"Помилка пошуку: {response.DebugInformation}");

        var ids = response.Documents.Select(d => d.Id).ToList();
        return (ids, (int)response.Total);
    }

    public async Task<(List<Guid> Ids, int TotalCount)> SearchAsync(
        string? query, string lang, Guid? categoryId, Guid? genderId,
        Guid? colorId, Guid? sizeId,
        int pageNumber, int pageSize, bool? hasSale = null)
    {
        pageNumber = Math.Max(1, pageNumber);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var trimmedQuery = query?.Trim();

        var filters = new List<Func<QueryContainerDescriptor<ProductSearchModel>, QueryContainer>>();

        if (categoryId.HasValue)
            filters.Add(f => f.Term(t => t
                .Field(p => p.CategoryId)
                .Value(categoryId.Value)));

        if (genderId.HasValue)
            filters.Add(f => f.Term(t => t
                .Field(p => p.GenderId)
                .Value(genderId.Value)));

        if (colorId.HasValue || sizeId.HasValue)
        {
            filters.Add(f => f.Nested(n => n
                .Path(p => p.Variants)
                .Query(nq => nq.Bool(nb =>
                {
                    var variantFilters = new List<Func<QueryContainerDescriptor<ProductSearchModel>, QueryContainer>>();

                    if (colorId.HasValue)
                        variantFilters.Add(vf => vf.Term(t => t
                            .Field("variants.colorId")
                            .Value(colorId.Value)));

                    if (sizeId.HasValue)
                        variantFilters.Add(vf => vf.Term(t => t
                            .Field("variants.sizeId")
                            .Value(sizeId.Value)));

                    if (hasSale == true)
                        variantFilters.Add(vf => vf.Term(t => t
                            .Field("variants.hasSale")
                            .Value(true)));

                    nb.Filter(variantFilters.ToArray());
                    return nb;
                }))
            ));
        }
        else if (hasSale == true)
        {
            filters.Add(f => f.Term(t => t
                .Field(p => p.HasSale)
                .Value(true)));
        }

        var response = await elasticClient.SearchAsync<ProductSearchModel>(s => s
            .Index(Index)
            .From((pageNumber - 1) * pageSize)
            .Size(pageSize)
            .Query(q => q.Bool(b =>
            {
                b.Filter(filters.ToArray());

                if (!string.IsNullOrWhiteSpace(trimmedQuery))
                    b.Must(m => BuildTextQuery(m, trimmedQuery, lang));
                else
                    b.Must(m => m.MatchAll());

                return b;
            }))
            .Sort(so => string.IsNullOrWhiteSpace(trimmedQuery)
                ? so.Ascending(p => p.CreatedAt)
                : so.Descending(SortSpecialField.Score).Ascending(p => p.CreatedAt))
        );

        if (!response.IsValid)
            throw new Exception($"Помилка пошуку: {response.DebugInformation}");

        var ids = response.Documents.Select(d => d.Id).ToList();
        return (ids, (int)response.Total);
    }

    public async Task DeleteProductAsync(Guid id)
    {
        var response = await elasticClient.DeleteAsync<ProductSearchModel>(id, idx => idx.Index(Index));
        if (!response.IsValid && response.Result != Result.NotFound)
            throw new Exception($"Не вдалося видалити товар {id} з індексу: {response.DebugInformation}");
    }
}