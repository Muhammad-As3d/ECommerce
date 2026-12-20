using ECommerce.Application.Abstractions.Validators;

namespace ECommerce.Application.Features.Products.Commands.CreateProductImage;

public class CreateProductImagesCommandValidator : AbstractValidator<CreateProductImagesCommand>
{
    public CreateProductImagesCommandValidator(IStringLocalizer localizer)
    {
        RuleForEach(c => c.Images)
            .Cascade(CascadeMode.Stop)
            .OverrideIndexer((_, _, _, _) => "")
            .SetValidator(new ImageFileValidator(localizer));
    }
}

