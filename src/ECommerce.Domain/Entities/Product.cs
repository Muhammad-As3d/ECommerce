using ECommerce.Domain.Entities.Common;
using ECommerce.Domain.Enums;

namespace ECommerce.Domain.Entities;

public sealed class Product : AuditableEntity
{
    public string NameEn { get; private set; } = string.Empty;
    public string NameAr { get; private set; } = string.Empty;
    public string DescriptionEn { get; private set; } = string.Empty;
    public string DescriptionAr { get; private set; } = string.Empty;
    public string Slug { get; private set; } = string.Empty;
    public bool IsActive { get; private set; }
    public Guid CategoryId { get; private set; }

    public Category Category { get; private set; } = null!;
    public ICollection<ProductVariant> Variants { get; private set; } = [];
    public ICollection<ProductImage> ProductImages { get; private set; } = [];

    private Product() { }

    public static Product CreateStub(Guid id) => new() { Id = id };

    public static Product Create(string nameEn, string nameAr, string descriptionEn, string descriptionAr, Guid categoryId) =>
        new()
        {
            NameEn = nameEn,
            NameAr = nameAr,
            DescriptionEn = descriptionEn,
            DescriptionAr = descriptionAr,
            Slug = nameEn.Trim().ToLowerInvariant().Replace(' ', '-'),
            CategoryId = categoryId,
            IsActive = true
        };

    public IReadOnlyCollection<string> Update(string nameEn, string nameAr, string descriptionEn, string descriptionAr)
    {
        NameEn = nameEn;
        NameAr = nameAr;
        DescriptionEn = descriptionEn;
        DescriptionAr = descriptionAr;

        return [nameof(NameEn), nameof(NameAr), nameof(DescriptionEn), nameof(DescriptionAr)];
    }

    public void AddImages(IEnumerable<string> imageUrls)
    {
        foreach (var imageUrl in imageUrls)
            ProductImages.Add(new ProductImage { ImageUrl = imageUrl });
    }

    public void AddVariant(RoastLevel? roastLevel, BlendType? blendType, int weightGrams, decimal price, int stock) =>
    Variants.Add(ProductVariant.Create(Id, roastLevel, blendType, weightGrams, price, stock));
}
