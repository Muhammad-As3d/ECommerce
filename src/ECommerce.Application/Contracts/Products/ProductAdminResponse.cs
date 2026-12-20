namespace ECommerce.Application.Contracts.Products;

public record ProductAdminResponse
{
    public Guid Id { get; init; }
    public Guid CategoryId { get; init; }
    public string NameEn { get; init; } = string.Empty;
    public string NameAr { get; init; } = string.Empty;
    public string DescriptionEn { get; init; } = string.Empty;
    public string DescriptionAr { get; init; } = string.Empty;
    public List<ProductVariantResponse> Variants { get; init; } = [];
    public bool IsDeleted { get; init; }
    public List<string> ImageURLs { get; init; } = [];
}
