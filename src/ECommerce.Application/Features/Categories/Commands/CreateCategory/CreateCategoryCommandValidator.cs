namespace ECommerce.Application.Features.Categories.Commands.CreateCategory;

public class CreateCategoryCommandValidator : AbstractValidator<CreateCategoryCommand>
{
    public CreateCategoryCommandValidator()
    {
        RuleFor(x => x.NameEn).NotEmpty().Length(3, 100);
        RuleFor(x => x.NameAr).NotEmpty().Length(3, 100);
        RuleFor(x => x.DescriptionEn).NotEmpty().Length(3, 500);
        RuleFor(x => x.DescriptionAr).NotEmpty().Length(3, 500);
    }
}
