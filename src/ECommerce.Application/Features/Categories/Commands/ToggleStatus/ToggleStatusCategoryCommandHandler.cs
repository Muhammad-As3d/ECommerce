namespace ECommerce.Application.Features.Categories.Commands.ToggleStatus;

public class ToggleStatusCategoryCommandHandler(IUnitOfWork unitOfWork) : IRequestHandler<ToggleStatusCategoryCommand, Result>
{
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public async Task<Result> Handle(ToggleStatusCategoryCommand request, CancellationToken cancellationToken)
    {
        var repo = _unitOfWork.Repository<Category>();

        // Only products still shown in the store block it: a category whose products are all stopped can be stopped too.
        var isCategoryHasProducts = await repo.AnyAsync(x => x.Id == request.Id && x.Products.Any(p => p.IsActive), cancellationToken);

        if (isCategoryHasProducts)
            return CategoryErrors.CategoryHasProducts;

        var affectedRows = await repo.ToggleStatusAsync(request.Id, cancellationToken);

        if (affectedRows == 0)
            return CategoryErrors.NotFound(request.Id);

        return Result.Success();
    }
}
