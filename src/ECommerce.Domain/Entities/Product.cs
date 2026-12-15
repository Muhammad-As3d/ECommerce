using ECommerce.Domain.Entities.Common;

namespace ECommerce.Domain.Entities;

public sealed class Product : AuditableEntity
{
    public string NameEn { get; private set; } = string.Empty;
    public string NameAr { get; private set; } = string.Empty;
    public string DescriptionEn { get; private set; } = string.Empty;
    public string DescriptionAr { get; private set; } = string.Empty;
    public string Slug { get; private set; } = string.Empty;
    public string Sku { get; private set; } = string.Empty;
    public decimal Price { get; private set; }
    public int Stock { get; private set; }
    public int ReservedStock { get; private set; }
    public int? ModelYear { get; private set; }

    public bool IsActive { get; private set; }
    public Guid CategoryId { get; private set; }

    public byte[] RowVersion { get; private set; } = [];

    public int AvailableStock => Stock - ReservedStock;

    public Category Category { get; private set; } = null!;
    public ICollection<ProductImage> ProductImages { get; private set; } = [];

    private Product() { }

    public static Product CreateStub(Guid id) => new() { Id = id };

    public static Product Create(string nameEn, string nameAr, string descriptionEn, string descriptionAr,
        int stock, int modelYear, decimal price, Guid categoryId) =>
        new()
        {
            NameEn = nameEn,
            NameAr = nameAr,
            DescriptionEn = descriptionEn,
            DescriptionAr = descriptionAr,
            Slug = nameEn.Trim().ToLowerInvariant().Replace(' ', '-'),
            Sku = $"SKU-{Guid.NewGuid():N}"[..16].ToUpperInvariant(),
            Stock = stock,
            ModelYear = modelYear,
            Price = price,
            CategoryId = categoryId,
            IsActive = true
        };

    public IReadOnlyCollection<string> Update(string nameEn, string nameAr, string descriptionEn, string descriptionAr,
        int stock, int modelYear, decimal price)
    {
        NameEn = nameEn;
        NameAr = nameAr;
        DescriptionEn = descriptionEn;
        DescriptionAr = descriptionAr;
        Stock = stock;
        ModelYear = modelYear;
        Price = price;

        return [nameof(NameEn), nameof(NameAr), nameof(DescriptionEn), nameof(DescriptionAr),
            nameof(Stock), nameof(ModelYear), nameof(Price)];
    }

    public void AddImages(IEnumerable<string> imageUrls)
    {
        foreach (var imageUrl in imageUrls)
            ProductImages.Add(new ProductImage { ImageUrl = imageUrl });
    }

    public void ReserveStock(int quantity)
    {
        if (quantity <= 0 || AvailableStock < quantity)
            throw new InvalidOperationException("Insufficient stock.");

        ReservedStock += quantity;
    }

    public void ConfirmReservedStock(int quantity)
    {
        if (quantity <= 0 || ReservedStock < quantity)
            throw new InvalidOperationException("Invalid reserved quantity.");

        ReservedStock -= quantity;
        Stock -= quantity;
    }

    public void ReleaseReservedStock(int quantity)
    {
        if (quantity <= 0 || ReservedStock < quantity)
            throw new InvalidOperationException("Invalid reserved quantity.");

        ReservedStock -= quantity;
    }
}
