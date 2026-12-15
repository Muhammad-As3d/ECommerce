namespace ECommerce.Application.Features.Categories.Commands.UpdateCategory;

public record UpdateCategoryCommand(
    Guid Id,
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr
)
: IRequest<Result>;



#region Validation

public class UpdateCategoryCommandValidator : AbstractValidator<UpdateCategoryCommand>
{
    public UpdateCategoryCommandValidator()
    {
        RuleFor(x => x.NameEn).NotEmpty().Length(3, 100);
        RuleFor(x => x.NameAr).NotEmpty().Length(3, 100);
        RuleFor(x => x.DescriptionEn).NotEmpty().Length(3, 500);
        RuleFor(x => x.DescriptionAr).NotEmpty().Length(3, 500);
    }
}

#endregion
