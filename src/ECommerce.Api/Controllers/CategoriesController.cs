using ECommerce.Api.ViewModels.Categories;
using ECommerce.Application.Features.Categories.Commands.CreateCategory;
using ECommerce.Application.Features.Categories.Commands.ToggleStatus;
using ECommerce.Application.Features.Categories.Commands.UpdateCategory;
using ECommerce.Application.Features.Categories.Queries.GetAllCategories;
using ECommerce.Application.Features.Categories.Queries.GetCategory;
using ECommerce.Application.Features.Categories.Queries.GetCategoryForEdit;
using ECommerce.Application.Features.Categories.Queries.GetCategoryProducts;

namespace ECommerce.Api.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class CategoriesController(ISender sender) : ApiBaseController
{
    [HttpGet("")]
    public async Task<IActionResult> GetAll([FromQuery] FiltersRequest request, CancellationToken cancellationToken)
    {
        var response = await sender.Send(new GetAllCategoriesQuery(request), cancellationToken);

        return Ok(response);
    }

    [HttpGet("{id:Guid}")]
    public async Task<IActionResult> Get([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetCategoryByIdQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [HttpGet("{id:Guid}/products")]
    public async Task<IActionResult> GetCategoryProducts([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetCategoryProductsQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpGet("{id:Guid}/edit")]
    public async Task<IActionResult> GetForEdit([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetCategoryForEditQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPost("")]
    public async Task<IActionResult> Create([FromBody] CategoryRequest request, CancellationToken cancellationToken)
    {
        var result = await sender.Send(request.Adapt<CreateCategoryCommand>(), cancellationToken);

        return HandleResult(result, nameof(Get), value => new { id = result.Value });
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPut("{id:Guid}")]
    public async Task<IActionResult> Update([FromRoute] Guid id, [FromBody] CategoryRequest request, CancellationToken cancellationToken)
    {
        var command = new UpdateCategoryCommand(id, request.NameEn, request.NameAr, request.DescriptionEn, request.DescriptionAr);

        var result = await sender.Send(command, cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPut("{id:Guid}/toggle-status")]
    public async Task<IActionResult> ToggleStatus([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new ToggleStatusCategoryCommand(id), cancellationToken);

        return HandleResult(result);
    }
}
