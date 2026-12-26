namespace ECommerce.Application.Features.Orders.Queries.GetOrder;

public record GetOrderByIdQuery(Guid Id) : IRequest<Result<OrderDetailsResponse>>;

internal class GetOrderByIdQueryHandler(IUnitOfWork unitOfWork, ICurrentUser currentUser) : IRequestHandler<GetOrderByIdQuery, Result<OrderDetailsResponse>>
{
    public async Task<Result<OrderDetailsResponse>> Handle(GetOrderByIdQuery request, CancellationToken cancellationToken)
    {
        var order = await unitOfWork
            .Repository<Order>()
            .GetByPredicateProjectAsync<OrderDetailsResponse>(x => x.Id == request.Id && x.UserId == currentUser.Id, cancellationToken);

        if (order is null)
            return OrderErrors.NotFound(request.Id);

        return Result.Success(order);
    }
}