using System.Linq.Expressions;

namespace ECommerce.Application.Specifications.ProductSpecifications;

public class ProductSpecification : Specification<Product>
{
    public ProductSpecification(FiltersRequest spec, Guid? id = default)
    {
        Predicate = x =>
        (x.Id == id || !id.HasValue) && !x.IsDeleted &&
        (!spec.CategoryId.HasValue || x.CategoryId == spec.CategoryId) &&
        (string.IsNullOrEmpty(spec.SearchValue) || x.Name.ToLower().Contains(spec.SearchValue.ToLower())
        || x.Description.ToLower().Contains(spec.SearchValue.ToLower()));

        ApplySorting(spec);
    }

    private void ApplySorting(FiltersRequest spec)
    {
        Action<Expression<Func<Product, object>>> sort = spec.IsDescending ? SortingByDescending : SortingBy;

        switch (spec.SortColumn?.ToLower())
        {
            case "name":
                sort(x => x.Name);
                break;

            case "description":
                sort(x => x.Description);
                break;

            case "price":
                sort(x => x.Price);
                break;

            default:
                sort(x => x.CreatedOn);
                break;
        }
    }
}
