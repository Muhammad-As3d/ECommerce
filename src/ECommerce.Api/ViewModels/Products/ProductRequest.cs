namespace ECommerce.Api.ViewModels.Products;

public record ProductRequest(
    Guid CategoryId,
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr,
    int Stock,
    int ModelYear,
    decimal Price,
    List<IFormFile> Images);

public record ProductUpdateRequest(
    Guid CategoryId,
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr,
    int Stock,
    int ModelYear,
    decimal Price);


