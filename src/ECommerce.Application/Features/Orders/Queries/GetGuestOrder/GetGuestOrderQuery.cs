using ECommerce.Application.Abstractions.Security;

namespace ECommerce.Application.Features.Orders.Queries.GetGuestOrder;

public record GetGuestOrderQuery(Guid Id, string Token) : IRequest<Result<OrderDetailsResponse>>;

internal sealed class GetGuestOrderQueryHandler(IUnitOfWork unitOfWork)
    : IRequestHandler<GetGuestOrderQuery, Result<OrderDetailsResponse>>
{
    public async Task<Result<OrderDetailsResponse>> Handle(GetGuestOrderQuery request, CancellationToken cancellationToken)
    {
        var tokenHash = GuestToken.Hash(request.Token);

        var order = await unitOfWork.Repository<Order>()
            .GetByPredicateProjectAsync<OrderDetailsResponse>(
                x => x.Id == request.Id && x.GuestTokenHash == tokenHash, cancellationToken);

        return order is null ? OrderErrors.NotFound(request.Id) : Result.Success(order);
    }
}
