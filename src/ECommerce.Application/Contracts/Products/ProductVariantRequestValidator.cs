namespace ECommerce.Application.Contracts.Products;

public class ProductVariantRequestValidator : AbstractValidator<ProductVariantRequest>
{
    public ProductVariantRequestValidator()
    {
        RuleFor(x => x.RoastLevel).IsInEnum();
        RuleFor(x => x.BlendType).IsInEnum();
        RuleFor(x => x.WeightGrams).GreaterThan(0);
        RuleFor(x => x.Price).GreaterThan(0);
        RuleFor(x => x.Stock).GreaterThanOrEqualTo(0);
    }
}