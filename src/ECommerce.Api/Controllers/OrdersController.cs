using ECommerce.Api.Authorization;
using ECommerce.Api.ViewModels.Orders;
using ECommerce.Application.Features.Orders.Commands.CancelOrder;
using ECommerce.Application.Features.Orders.Commands.GuestCheckout;
using ECommerce.Application.Features.Orders.Commands.MarkOrderAsDelivered;
using ECommerce.Application.Features.Orders.Commands.MarkOrderAsShipped;
using ECommerce.Application.Features.Orders.Commands.OrderCheckout;
using ECommerce.Application.Features.Orders.Commands.StartProcessing;
using ECommerce.Application.Features.Orders.Queries.GetAllOrders;
using ECommerce.Application.Features.Orders.Queries.GetGuestOrder;
using ECommerce.Application.Features.Orders.Queries.GetOrder;
using ECommerce.Application.Features.Orders.Queries.GetOrderForAdmin;
using ECommerce.Application.Features.Orders.Queries.GetOrders;
using ECommerce.Application.Features.Orders.Queries.GetOrderStatusHistory;
using Microsoft.AspNetCore.RateLimiting;

namespace ECommerce.Api.Controllers;

[Route("api/v1/")]
public class OrdersController(ISender sender) : ApiBaseController
{
    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpGet("admin/orders")]
    public async Task<IActionResult> GetAll([FromQuery] FiltersRequest filters, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new GetAllOrdersQuery(filters), cancellationToken);

        return Ok(result);
    }

    [Authorize(Roles = DefaultRoles.Customer.Name)]
    [HttpGet("orders")]
    public async Task<IActionResult> GetAllByUser([FromQuery] FiltersRequest filters, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new GetOrdersQuery(filters), cancellationToken);

        return Ok(result);
    }

    [Authorize(Roles = DefaultRoles.Customer.Name)]
    [HttpGet("orders/{id:guid}")]
    public async Task<IActionResult> GetById([FromRoute] Guid id, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new GetOrderByIdQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [HasPermission(Permissions.GetOrderById)]
    [HttpGet("admin/orders/{id:guid}")]
    public async Task<IActionResult> GetByIdForAdmin([FromRoute] Guid id, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new GetOrderForAdminQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Customer.Name)]
    [HttpPost("orders/checkout")]
    public async Task<IActionResult> Checkout([FromBody] OrderRequest request, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(request.Adapt<OrderCheckoutCommand>(), cancellationToken);

        return HandleResult(result);
    }

    [AllowAnonymous]
    [EnableRateLimiting(RateLimitPolicies.GuestCheckout)]
    [HttpPost("orders/guest-checkout")]
    public async Task<IActionResult> GuestCheckout([FromBody] GuestOrderRequest request, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(request.Adapt<GuestCheckoutCommand>(), cancellationToken);

        return HandleResult(result);
    }

    [AllowAnonymous]
    [HttpGet("orders/guest/{id:guid}")]
    public async Task<IActionResult> GetGuestOrder([FromRoute] Guid id, [FromHeader(Name = "X-Guest-Token")] string token, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new GetGuestOrderQuery(id, token), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Customer.Name)]
    [HttpPost("orders/{id:guid}/cancel")]
    public async Task<IActionResult> Cancel([FromRoute] Guid id, [FromBody] CancelOrderRequest request, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new CancelOrderCommand(id, request.Reason), cancellationToken);

        return HandleResult(result);
    }

    [HasPermission(Permissions.CancelOrders)]
    [HttpPost("admin/orders/{id:guid}/cancel")]
    public async Task<IActionResult> AdminCancel([FromRoute] Guid id, [FromBody] CancelOrderRequest request, CancellationToken ct = default)
    {
        var result = await sender.Send(new CancelOrderCommand(id, request.Reason, ByAdmin: true), ct);
        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPost("admin/orders/{id:guid}/process")]
    public async Task<IActionResult> StartProcessing([FromRoute] Guid id, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new StartProcessingCommand(id), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPost("admin/orders/{id:guid}/ship")]
    public async Task<IActionResult> MarkAsShipped([FromRoute] Guid id, [FromBody] MarkOrderAsShippedRequest request, CancellationToken cancellationToken = default)
    {
        var command = request.Adapt<MarkOrderAsShippedCommand>() with { OrderId = id };

        var result = await sender.Send(command, cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPost("admin/orders/{id:guid}/deliver")]
    public async Task<IActionResult> MarkAsDelivered([FromRoute] Guid id, CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new MarkOrderAsDeliveredCommand(id), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name + "," + DefaultRoles.Customer.Name)]
    [HttpGet("orders/{id:guid}/status-history")]
    public async Task<IActionResult> GetStatusHistory([FromRoute] Guid id, CancellationToken cancellationToken = default)
    {
        var canAccessAnyOrder = User.IsInRole(DefaultRoles.Admin.Name);
        var result = await sender.Send(new GetOrderStatusHistoryQuery(id, canAccessAnyOrder), cancellationToken);

        return HandleResult(result);
    }
}
