using ECommerce.Domain.Abstractions;

namespace ECommerce.Domain.Errors;

public static class ProductErrors
{
    public static Error NotFound(Guid id) =>
        Error.NotFound("Product.NotFound", $"Product with ID '{id}' was not found", id);

    public static readonly Error NotfoundProductImages =
        Error.NotFound("Product.NotfoundProductImages", $"Product has not any images or productId is false.");

    public static Error VariantNotFound(Guid id) =>
    Error.NotFound("Product.VariantNotFound", $"Product variant with ID '{id}' was not found", id);

    public static Error VariantAlreadyExists =>
        Error.Conflict("Product.VariantAlreadyExists", "This product already has a variant with the same roast, blend and weight.");

    public static Error LastVariant =>
        Error.Conflict("Product.LastVariant", "A product must have at least one variant.");
}
