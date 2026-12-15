namespace ECommerce.Application.Features.Categories.Commands.CreateCategory;

public class CreateCategoryCommandHandler(IUnitOfWork unitOfWork) : IRequestHandler<CreateCategoryCommand, Result<Guid>>
{
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<Result<Guid>> Handle(CreateCategoryCommand request, CancellationToken cancellationToken)
    {
        var repo = _unitOfWork.Repository<Category>();

        var isNameExists = await repo.AnyAsync(
            x => x.NameEn == request.NameEn || x.NameAr == request.NameAr, cancellationToken);

        if (isNameExists)
            return CategoryErrors.DuplicatedName;

        var category = Category.Create(request.NameEn, request.NameAr, request.DescriptionEn, request.DescriptionAr);

        await repo.AddAsync(category, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success(category.Id);
    }
}
