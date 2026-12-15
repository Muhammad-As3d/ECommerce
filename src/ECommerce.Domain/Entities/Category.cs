using ECommerce.Domain.Entities.Common;

namespace ECommerce.Domain.Entities;

public class Category : AuditableEntity
{
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string DescriptionEn { get; set; } = string.Empty;
    public string DescriptionAr { get; set; } = string.Empty;
    public ICollection<Product> Products { get; set; } = [];

    private Category() { }
    public static Category CreateStub(Guid id) => new() { Id = id };

    public static Category Create(string nameEn, string nameAr, string descriptionEn, string descriptionAr) =>
         new()
         {
             NameEn = nameEn,
             NameAr = nameAr,
             DescriptionEn = descriptionEn,
             DescriptionAr = descriptionAr
         };

    public IReadOnlyCollection<string> Update(string nameEn, string nameAr, string descriptionEn, string descriptionAr)
    {
        NameEn = nameEn;
        NameAr = nameAr;
        DescriptionEn = descriptionEn;
        DescriptionAr = descriptionAr;

        return [nameof(NameEn), nameof(NameAr), nameof(DescriptionEn), nameof(DescriptionAr)];
    }
}
