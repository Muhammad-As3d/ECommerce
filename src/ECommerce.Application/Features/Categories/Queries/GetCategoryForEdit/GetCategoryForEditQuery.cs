namespace ECommerce.Application.Features.Categories.Queries.GetCategoryForEdit;

public record GetCategoryForEditQuery(Guid Id) : IRequest<Result<CategoryAdminResponse>>;

public class GetCategoryForEditQueryHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetCategoryForEditQuery, Result<CategoryAdminResponse>>
{
    public async Task<Result<CategoryAdminResponse>> Handle(GetCategoryForEditQuery request, CancellationToken cancellationToken)
    {
        var category = await unitOfWork
            .Repository<Category>()
            .GetByPredicateProjectAsync<CategoryAdminResponse>(x => x.Id == request.Id, cancellationToken);

        return category is null
            ? CategoryErrors.NotFound(request.Id)
            : Result.Success(category);
    }
}
