using ECommerce.Api.Authorization;
using ECommerce.Api.ViewModels.Banners;
using ECommerce.Application.Features.Banners.Commands.CreateBanner;
using ECommerce.Application.Features.Banners.Commands.DeleteBanner;
using ECommerce.Application.Features.Banners.Commands.ToggleStatus;
using ECommerce.Application.Features.Banners.Commands.UpdateBanner;
using ECommerce.Application.Features.Banners.Queries.GetActiveBanners;
using ECommerce.Application.Features.Banners.Queries.GetAllBanners;
using ECommerce.Application.Features.Banners.Queries.GetBannerForEdit;
using ECommerce.Domain.Enums;

namespace ECommerce.Api.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class BannersController(ISender sender) : ApiBaseController
{
    [HttpGet("")]
    public async Task<IActionResult> GetActive([FromQuery] BannerPosition? position, CancellationToken cancellationToken)
    {
        var response = await sender.Send(new GetActiveBannersQuery(position), cancellationToken);

        return Ok(response);
    }

    [HttpGet("admin")]
    [HasPermission(Permissions.GetAllBanner)]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var response = await sender.Send(new GetAllBannersQuery(), cancellationToken);

        return Ok(response);
    }


    [HttpGet("{id:Guid}/edit")]
    [HasPermission(Permissions.GetForEditBanner)]
    public async Task<IActionResult> GetForEdit([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetBannerForEditQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [HttpPost("")]
    [HasPermission(Permissions.AddBanner)]
    public async Task<IActionResult> Create([FromForm] BannerRequest request, CancellationToken cancellationToken)
    {
        var result = await sender.Send(request.Adapt<CreateBannerCommand>(), cancellationToken);

        return HandleResult(result);
    }

    [HttpPut("{id:Guid}")]
    [HasPermission(Permissions.UpdateBanner)]
    public async Task<IActionResult> Update([FromRoute] Guid id, [FromForm] BannerUpdateRequest request, CancellationToken cancellationToken)
    {
        var command = request.Adapt<UpdateBannerCommand>() with { Id = id };

        var result = await sender.Send(command, cancellationToken);

        return HandleResult(result);
    }

    [HttpPut("{id:Guid}/toggle-status")]
    [HasPermission(Permissions.ToggleStatusBanner)]
    public async Task<IActionResult> ToggleStatus([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new ToggleStatusBannerCommand(id), cancellationToken);

        return HandleResult(result);
    }

    [HttpDelete("{id:Guid}")]
    [HasPermission(Permissions.DeleteBanner)]
    public async Task<IActionResult> Delete([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new DeleteBannerCommand(id), cancellationToken);

        return HandleResult(result);
    }
}
