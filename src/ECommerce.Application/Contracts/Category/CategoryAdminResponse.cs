namespace ECommerce.Application.Contracts.Category;

// Both languages, for the admin edit form.
public record CategoryAdminResponse(
    Guid Id,
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr
);
