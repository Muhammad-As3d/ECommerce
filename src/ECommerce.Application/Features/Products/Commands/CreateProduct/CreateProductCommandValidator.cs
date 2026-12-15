using ECommerce.Application.Abstractions.Constants;

namespace ECommerce.Application.Features.Products.Commands.CreateProduct;

public class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator(IStringLocalizer localizer)
    {
        RuleFor(c => c.NameEn).NotEmpty().Length(3, 200);
        RuleFor(c => c.NameAr).NotEmpty().Length(3, 200);
        RuleFor(c => c.DescriptionEn).NotEmpty().MaximumLength(500);
        RuleFor(c => c.DescriptionAr).NotEmpty().MaximumLength(500);

        RuleFor(c => c.Price)
            .GreaterThan(0);

        RuleFor(c => c.Stock)
            .GreaterThan(0);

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