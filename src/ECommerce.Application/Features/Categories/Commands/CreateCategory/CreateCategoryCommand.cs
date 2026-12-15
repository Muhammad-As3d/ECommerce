namespace ECommerce.Application.Features.Categories.Commands.CreateCategory;

public record CreateCategoryCommand(
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr
) : IRequest<Result<Guid>>;
