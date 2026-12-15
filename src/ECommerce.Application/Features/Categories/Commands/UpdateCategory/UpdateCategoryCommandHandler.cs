using ECommerce.Application.Features.Categories.Commands.UpdateCategory;

namespace ECommerce.Application.Features.Categories.Commands.Update;

public class UpdateCategoryCommandHandler(IUnitOfWork unitOfWork) : IRequestHandler<UpdateCategoryCommand, Result>
{
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<Result> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
    {
        var repo = _unitOfWork.Repository<Category>();
        var exists = await repo.AnyAsync(x => x.Id == request.Id, cancellationToken);

        if (!exists)
            return CategoryErrors.NotFound(request.Id);

        var isNameUsedByAnother = await repo.AnyAsync(
            x => x.Id != request.Id && (x.NameEn == request.NameEn || x.NameAr == request.NameAr), cancellationToken);

        if (isNameUsedByAnother)
            return CategoryErrors.DuplicatedName;

        var category = Category.CreateStub(request.Id);

        var changedProperties = category.Update(request.NameEn, request.NameAr, request.DescriptionEn, request.DescriptionAr);

        repo.PartialUpdate(category, changedProperties);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
