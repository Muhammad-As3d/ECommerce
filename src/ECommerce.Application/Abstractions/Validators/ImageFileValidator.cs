using ECommerce.Application.Abstractions.Constants;
using Microsoft.AspNetCore.Http;

namespace ECommerce.Application.Abstractions.Validators;

// Validates one image. Single file: SetValidator. List of files: RuleForEach + SetValidator.
public class ImageFileValidator : AbstractValidator<IFormFile>
{
    public ImageFileValidator(IStringLocalizer localizer)
    {
        RuleFor(file => file)
            .Must(file => FileSettings.AllowedImagesExtensions.Contains(
                Path.GetExtension(file.FileName), StringComparer.OrdinalIgnoreCase))
            .WithErrorCode("Validation.InvalidImageExtension")
            .WithMessage(_ => localizer["Validation.InvalidImageExtension",
                string.Join(", ", FileSettings.AllowedImagesExtensions)].Value)
            .Must(file => file.Length <= FileSettings.MaxImageSizeInBytes)
            .WithErrorCode("Validation.ImageTooLarge")
            .WithMessage(_ => localizer["Validation.ImageTooLarge", FileSettings.MaxImageSizeInMB].Value);
    }
}
