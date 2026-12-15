namespace ECommerce.Application.Specifications.ProductSpecifications;

public class GetProductByIdSpecification : Specification<Product>
{
    public GetProductByIdSpecification(Guid productId, bool includeDisabled = false)
    {
        Predicate = x =>
            x.Id == productId &&
            (includeDisabled || !x.IsDeleted);
    }
}
