using ECommerce.Api.Authorization;

namespace ECommerce.Api.Controllers;

[Route("api/v1/[controller]")]
[ApiController]
public class ProductsController(ISender sender) : ApiBaseController
{

    [HttpGet("")]
    public async Task<IActionResult> GetAll([FromQuery] FiltersRequest spec, CancellationToken cancellationToken)
    {
        var response = await sender.Send(new GetAllProductsQuery(spec), cancellationToken);

        return Ok(response);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Get([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetProductByIdQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpGet("{id:Guid}/edit")]
    public async Task<IActionResult> GetForEdit([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new GetProductForEditQuery(id), cancellationToken);

        return HandleResult(result);
    }

    [HttpPost("")] 
    [HasPermission(Permissions.AddProduct)]
    public async Task<IActionResult> Create([FromForm] ProductRequest request, CancellationToken cancellationToken) 
    {
        var result = await sender.Send(request.Adapt<CreateProductCommand>(), cancellationToken);

        return HandleResult(result, nameof(Get), value => new { id = result.Value });
    }

    [HasPermission(Permissions.AddProductImages)]
    [HttpPost("{productId:Guid}/images")]
    public async Task<IActionResult> CreateImages([FromRoute] Guid productId, [FromForm] ProductImagesRequest request, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new CreateProductImagesCommand(productId, request.Images), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPut("{id:Guid}")]
    public async Task<IActionResult> Update([FromRoute] Guid id, [FromBody] ProductUpdateRequest request, CancellationToken cancellationToken)
    {
        var command = request.Adapt<UpdateProductCommand>() with { Id = id };

        var result = await sender.Send(command, cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpPut("{id:Guid}/toggle-status")]
    public async Task<IActionResult> ToggleStatus([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new ToggleStatusProductCommand(id), cancellationToken);

        return HandleResult(result);
    }

    [Authorize(Roles = DefaultRoles.Admin.Name)]
    [HttpDelete("{id:Guid}/images")]
    public async Task<IActionResult> DeleteImages([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        var result = await sender.Send(new DeleteProductImagesCommand(id), cancellationToken);

        return HandleResult(result);
    }
}
