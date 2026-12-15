namespace ECommerce.Application.Features.Products.Commands.UpdateProduct;

public class UpdateProductCommandValidator : AbstractValidator<UpdateProductCommand>
{
    public UpdateProductCommandValidator()
    {
        RuleFor(c => c.NameEn).NotEmpty().Length(3, 200);
        RuleFor(c => c.NameAr).NotEmpty().Length(3, 200);
        RuleFor(c => c.DescriptionEn).NotEmpty().MaximumLength(500);
        RuleFor(c => c.DescriptionAr).NotEmpty().MaximumLength(500);

        RuleFor(c => c.Price)
            .GreaterThan(0);

        RuleFor(c => c.Stock)
            .GreaterThan(0);
    }
}

