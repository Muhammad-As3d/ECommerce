using ECommerce.Application.Abstractions.Validators;

namespace ECommerce.Application.Features.Products.Commands.CreateProduct;

public class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator(IStringLocalizer localizer)
    {
        RuleFor(c => c.NameEn).NotEmpty().Length(3, 200);
        RuleFor(c => c.NameAr).NotEmpty().Length(3, 200);
        RuleFor(c => c.DescriptionEn).NotEmpty().MaximumLength(500);
        RuleFor(c => c.DescriptionAr).NotEmpty().MaximumLength(500);

        RuleFor(c => c.Variants).NotEmpty();
        RuleForEach(c => c.Variants).SetValidator(new ProductVariantRequestValidator());

        RuleFor(c => c.Variants)
            .Must(variants => variants.DistinctBy(v => (v.RoastLevel, v.BlendType, v.WeightGrams)).Count() == variants.Count)
            .When(c => c.Variants is not null)
            .WithMessage(_ => localizer["Product.VariantAlreadyExists"]);

        RuleForEach(c => c.Images)
            .Cascade(CascadeMode.Stop)
            .OverrideIndexer((_, _, _, _) => "")
            .SetValidator(new ImageFileValidator(localizer));
    }
}