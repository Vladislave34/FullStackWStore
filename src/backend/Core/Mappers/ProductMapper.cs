using AutoMapper;
using Core.Models.Feedback;
using Core.Models.Product;
using Core.Models.ProductVariant;
using Domain;
using Domain.Entities;

namespace Core.Mappers;

public class ProductMapper  : Profile 
{
    public ProductMapper()
    {
        CreateMap<ProductEntity, ProductItemModel>()
            .ForMember(x => x.Category,
                opt => opt.MapFrom(src => src.CategoryEntity.Name))
            .ForMember(x => x.CategoryUk,
                opt => opt.MapFrom(src => src.CategoryEntity.NameUk))
            .ForMember(x => x.Store,
                opt => opt.MapFrom(src => src.Store.Name))
            .ForMember(x => x.Gender,
                opt => opt.MapFrom(src => src.GenderEntity.Name))
            .ForMember(x => x.GenderUk,
                opt => opt.MapFrom(src => src.GenderEntity.NameUk))
            .ForMember(x => x.Feedbacks,
                opt => opt.MapFrom(src => src.Feedbacks
                    .Where(f => !f.IsDeleted)
                    .OrderByDescending(f => f.CreatedAt)))
            .ForMember(x => x.Variants,
                opt => opt.MapFrom(src => src.Variants
                    .Where(v => !v.IsDeleted)));
        CreateMap<ProductAddUpdateModel, ProductEntity>();
        CreateMap<ProductEntity, ProductSearchModel>()
            .ForMember(x => x.Variants,
                opt => opt.MapFrom(src => src.Variants.Where(v => !v.IsDeleted)))
            .ForMember(x => x.HasSale,
                opt => opt.MapFrom(src => src.Variants.Any(v => !v.IsDeleted && v.SaleId != null)));
        CreateMap<ProductVariantEntity, ProductVariantSearchModel>()
            .ForMember(x => x.HasSale,
                opt => opt.MapFrom(src => src.SaleId != null));
    }
}