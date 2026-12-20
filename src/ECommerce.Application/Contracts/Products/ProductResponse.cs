namespace ECommerce.Application.Contracts.Products;

public record ProductResponse
{
    public Guid Id { get; init; }
    public Guid CategoryId { get; init; }
    public string CategoryName { get; init; } = string.Empty;
    public string Name { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public List<string> ImageURLs { get; init; } = [];
    public List<ProductVariantResponse> Variants { get; init; } = [];

    public decimal MinPrice => Variants.Count == 0 ? 0 : Variants.Min(v => v.Price);
    public bool IsInStock => Variants.Any(v => v.Stock > 0);
}