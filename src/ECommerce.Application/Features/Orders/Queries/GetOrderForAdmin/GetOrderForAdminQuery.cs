namespace ECommerce.Application.Features.Orders.Queries.GetOrderForAdmin;

public record GetOrderForAdminQuery(Guid Id) : IRequest<Result<OrderAdminDetailsResponse>>;

internal class GetOrderForAdminQueryHandler(IUnitOfWork unitOfWork) : IRequestHandler<GetOrderForAdminQuery, Result<OrderAdminDetailsResponse>>
{
    public async Task<Result<OrderAdminDetailsResponse>> Handle(GetOrderForAdminQuery request, CancellationToken cancellationToken)
    {
        var order = await unitOfWork
            .Repository<Order>()
            .GetByPredicateProjectAsync<OrderAdminDetailsResponse>(x => x.Id == request.Id, cancellationToken);

        if (order is null)
            return OrderErrors.NotFound(request.Id);

        return Result.Success(order);
    }
}