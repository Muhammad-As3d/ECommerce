namespace ECommerce.Api.ViewModels.Products;

public record ProductRequest(
    Guid CategoryId,
    string Name,
    string Description,
    int Stock,
    int ModelYear,
    decimal Price,
    List<IFormFile> Images
);

public record ProductUpdateRequest(
    Guid CategoryId,
    string Name,
    string Description,
    int Stock,
    int ModelYear,
    decimal Price
);


