using ECommerce.Application.Abstractions.Pagination;
using System.Linq.Expressions;

namespace ECommerce.Application.Specifications.CategorySpecifications;

public class CategorySpecification : Specification<Category>
{
    public CategorySpecification(FiltersRequest spec)
    {
        // Search both languages: the user may type an English name while the site is in Arabic.
        Predicate = x =>
            string.IsNullOrEmpty(spec.SearchValue)
            || x.NameEn.Contains(spec.SearchValue)
            || x.NameAr.Contains(spec.SearchValue);

        ApplySorting(spec);
    }

    private void ApplySorting(FiltersRequest spec)
    {
        Action<Expression<Func<Category, object>>> sort = spec.IsDescending ? SortingByDescending : SortingBy;

        switch (spec.SortColumn?.ToLower())
        {
            case "name":
                sort(x => CurrentLanguage.IsArabic ? x.NameAr : x.NameEn);
                break;

            case "description":
                sort(x => CurrentLanguage.IsArabic ? x.DescriptionAr : x.DescriptionEn);
                break;

            default:
                sort(x => x.Id);
                break;
        }
    }
}
