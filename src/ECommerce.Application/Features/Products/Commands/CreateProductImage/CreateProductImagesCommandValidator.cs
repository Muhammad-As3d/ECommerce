using ECommerce.Application.Abstractions.Constants;

namespace ECommerce.Application.Features.Products.Commands.CreateProductImage;

public class CreateProductImagesCommandValidator : AbstractValidator<CreateProductImagesCommand>
{
    public CreateProductImagesCommandValidator(IStringLocalizer localizer)
    {

        RuleFor(c => c.Images)
            .Must((request, images) =>
            {
                return images.All(file =>
                {
                    var extension = Path.GetExtension(file.FileName).ToLower();

                    return FileSettings.AllowedImagesExtensions.Contains(extension);
                });
            })
            .WithErrorCode("Validation.InvalidImageExtension")
            .WithMessage(_ => localizer["Validation.InvalidImageExtension", string.Join(", ", FileSettings.AllowedImagesExtensions)].Value)
            .When(x => x.Images is not null);
    }
}

