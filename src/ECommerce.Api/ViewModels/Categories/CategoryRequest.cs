using FluentValidation;

namespace ECommerce.Api.ViewModels.Categories;

public record CategoryRequest(
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr);


#region Validation

public class CategoryRequestValidator : AbstractValidator<CategoryRequest>
{
    public CategoryRequestValidator()
    {
        RuleFor(x => x.NameEn).NotEmpty().Length(3, 100);
        RuleFor(x => x.NameAr).NotEmpty().Length(3, 100);
        RuleFor(x => x.DescriptionEn).NotEmpty().Length(3, 500);
        RuleFor(x => x.DescriptionAr).NotEmpty().Length(3, 500);
    }
}

#endregion
