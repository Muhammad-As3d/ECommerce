namespace ECommerce.Application.Specifications.ProductSpecifications;

public class GetProductByIdSpecification : Specification<Product>
{
    public GetProductByIdSpecification(Guid productId)
    {
        Predicate = x =>
            x.Id == productId &&
            !x.IsDeleted;
    }
}