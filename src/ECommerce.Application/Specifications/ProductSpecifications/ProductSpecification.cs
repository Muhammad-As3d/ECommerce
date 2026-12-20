using System.Linq.Expressions;

namespace ECommerce.Application.Specifications.ProductSpecifications;

public class ProductSpecification : Specification<Product>
{
    public ProductSpecification(FiltersRequest spec, Guid? id = default)
    {
        Predicate = x =>
            (x.Id == id || !id.HasValue) && !x.IsDeleted &&
            (!spec.CategoryId.HasValue || x.CategoryId == spec.CategoryId) &&
            (string.IsNullOrEmpty(spec.SearchValue)
                || x.NameEn.Contains(spec.SearchValue) || x.NameAr.Contains(spec.SearchValue)
                || x.DescriptionEn.Contains(spec.SearchValue) || x.DescriptionAr.Contains(spec.SearchValue));

        ApplySorting(spec);
    }

    private void ApplySorting(FiltersRequest spec)
    {
        Action<Expression<Func<Product, object>>> sort = spec.IsDescending ? SortingByDescending : SortingBy;

        switch (spec.SortColumn?.ToLower())
        {
            case "name":
                sort(x => CurrentLanguage.IsArabic ? x.NameAr : x.NameEn);
                break;

            case "description":
                sort(x => CurrentLanguage.IsArabic ? x.DescriptionAr : x.DescriptionEn);
                break;

            case "price":
                sort(x => x.Variants.Where(v => !v.IsDeleted).Min(v => v.Price));
                break;

            default:
                sort(x => x.CreatedOn);
                break;
        }
    }
}
