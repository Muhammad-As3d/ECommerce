using ECommerce.Application.Contracts.Banners;
using static ECommerce.Application.Abstractions.ImageUrls;

namespace ECommerce.Application.Mappings;

public class MappingProfile : IRegister
{
    public void Register(TypeAdapterConfig config)
    {
        config.Default.MapToConstructor(true);

        #region Category
        config.NewConfig<Category, CategoryResponse>()
            .Map(dest => dest.Name, src => CurrentLanguage.IsArabic ? src.NameAr : src.NameEn)
            .Map(dest => dest.Description, src => CurrentLanguage.IsArabic ? src.DescriptionAr : src.DescriptionEn);

        config.NewConfig<Category, CategoryProductsResponse>()
            .Map(dest => dest.Name, src => CurrentLanguage.IsArabic ? src.NameAr : src.NameEn)
            .Map(dest => dest.Description, src => CurrentLanguage.IsArabic ? src.DescriptionAr : src.DescriptionEn)
            .Map(dest => dest.Products, src => src.Products);

        config.NewConfig<Category, CategoryAdminResponse>();

        #endregion

        #region Banner
        config.NewConfig<Banner, BannerResponse>()
            .Map(dest => dest.Title, src => CurrentLanguage.IsArabic ? src.TitleAr : src.TitleEn)
            .Map(dest => dest.Subtitle, src => CurrentLanguage.IsArabic ? src.SubtitleAr : src.SubtitleEn)
            .Map(dest => dest.ImageUrl, src => ToPublicImageUrl(CurrentLanguage.IsArabic ? src.ImageUrlAr : src.ImageUrlEn))
            .Map(dest => dest.MobileImageUrl, src => ToPublicImageUrl(CurrentLanguage.IsArabic
                ? src.MobileImageUrlAr ?? src.ImageUrlAr
                : src.MobileImageUrlEn ?? src.ImageUrlEn));

        config.NewConfig<Banner, BannerAdminResponse>()
          .Map(dest => dest.ImageUrlAr, src => ToPublicImageUrl(src.ImageUrlAr))
          .Map(dest => dest.ImageUrlEn, src => ToPublicImageUrl(src.ImageUrlEn));

        config.NewConfig<Banner, BannerForEditResponse>()
          .Map(dest => dest.ImageUrlAr, src => ToPublicImageUrl(src.ImageUrlAr))
          .Map(dest => dest.ImageUrlEn, src => ToPublicImageUrl(src.ImageUrlEn))
          .Map(dest => dest.MobileImageUrlAr, src => src.MobileImageUrlAr == null ? null : ToPublicImageUrl(src.MobileImageUrlAr))
          .Map(dest => dest.MobileImageUrlEn, src => src.MobileImageUrlEn == null ? null : ToPublicImageUrl(src.MobileImageUrlEn));

        #endregion

        //Product Mappings
        config.NewConfig<Product, ProductResponse>()
            .Map(dest => dest.CategoryName, src => CurrentLanguage.IsArabic ? src.Category.NameAr : src.Category.NameEn)
            .Map(dest => dest.Variants, src => src.Variants
                .Where(v => !v.IsDeleted)
                .OrderBy(v => v.WeightGrams).ThenBy(v => v.RoastLevel).ThenBy(v => v.BlendType)
                .Select(v => new ProductVariantResponse(v.Id, v.RoastLevel, v.BlendType, v.WeightGrams, v.Price, v.Stock, v.Sku))
                .ToList())
            .Map(dest => dest.Name, src => CurrentLanguage.IsArabic ? src.NameAr : src.NameEn)
            .Map(dest => dest.Description, src => CurrentLanguage.IsArabic ? src.DescriptionAr : src.DescriptionEn)
            .Map(dest => dest.ImageURLs,
                src => src.ProductImages.Select(x => ToPublicImageUrl(x.ImageUrl)).ToList());

        config.NewConfig<Product, ProductAdminResponse>()
            .Map(dest => dest.Variants, src => src.Variants
                .Where(v => !v.IsDeleted)
                .OrderBy(v => v.WeightGrams).ThenBy(v => v.RoastLevel).ThenBy(v => v.BlendType)
                .Select(v => new ProductVariantResponse(v.Id, v.RoastLevel, v.BlendType, v.WeightGrams, v.Price, v.Stock, v.Sku))
                .ToList())
            .Map(dest => dest.ImageURLs,
                src => src.ProductImages.Select(x => ToPublicImageUrl(x.ImageUrl)).ToList());

        config.NewConfig<Product, ProductImagesResponse>()
            .Map(dest => dest.ImagesUrls,
                src => src.ProductImages.Select(x => ToPublicImageUrl(x.ImageUrl)).ToList());

        config.NewConfig<ProductImage, ProductImageResponse>()
            .MapWith(src => new ProductImageResponse(src.Id, ToPublicImageUrl(src.ImageUrl)));

        #region Cart
        config.NewConfig<CartItem, CartItemResponse>()
            .MapWith(src =>
            new CartItemResponse(src.Id,
            src.ProductVariant.ProductId,
            src.ProductVariantId,
            CurrentLanguage.IsArabic ? src.ProductVariant.Product.NameAr : src.ProductVariant.Product.NameEn,
            VariantLabel.Current(src.ProductVariant.RoastLevel, src.ProductVariant.BlendType, src.ProductVariant.WeightGrams),
            ToPublicImageUrl(src.ProductVariant.Product.ProductImages.Select(x => x.ImageUrl).FirstOrDefault()),
            src.UnitPriceSnapshot,
            src.Quantity,
            src.Quantity * src.UnitPriceSnapshot,
            src.Quantity <= src.ProductVariant.Stock));

        config.NewConfig<Cart, CartResponse>()
            .MapWith(src => new CartResponse(src.Id, src.CartItems!.Count()));

        #endregion

        #region Wishlist
        config.NewConfig<WishlistItem, WishlistItemResponse>()
            .MapWith(src =>
            new WishlistItemResponse(src.Id,
            src.ProductId,
            CurrentLanguage.IsArabic ? src.Product.NameAr : src.Product.NameEn,
            ToPublicImageUrl(src.Product.ProductImages.Select(x => x.ImageUrl).FirstOrDefault()),
            src.Product.Variants.Where(v => !v.IsDeleted).Min(v => v.Price),
            src.Product.Variants.Any(v => !v.IsDeleted && v.Stock > 0)));

        config.NewConfig<Wishlist, WishlistResponse>()
            .MapWith(src => new WishlistResponse(src.Id, src.Items.Count()));

        #endregion

        #region Address

        config.NewConfig<Address, AddressResponse>();
        #endregion

        #region Order 

        config.NewConfig<ShippingAddressSnapshot, ShippingAddressResponse>()
            .MapWith(address => new ShippingAddressResponse(
                address.FullName,
                address.Street,
                address.City,
                address.Governorate,
                address.Country,
                address.PostalCode,
                address.PhoneNumber));

        config.NewConfig<Order, OrderUserResponse>()
            .MapWith(src => new OrderUserResponse(
                src.Id,
                src.OrderNumber,
                src.Status.ToString(),
                src.CreatedOn,
                src.Items.Count(),
                src.EstimatedDeliveryFrom,
                src.EstimatedDeliveryTo,
                src.SubTotal,
                src.DiscountAmount,
                src.ShippingFee,
                src.TaxAmount,
                src.TotalAmount
            ));

        config.NewConfig<OrderItem, OrderItemResponse>()
            .MapWith(item => new OrderItemResponse(
                item.Id,
                CurrentLanguage.IsArabic ? item.ProductNameArSnapshot : item.ProductNameEnSnapshot,
                CurrentLanguage.IsArabic ? item.VariantAttributesArSnapshot : item.VariantAttributesEnSnapshot,
                item.UnitPriceSnapshot,
                item.Quantity,
                item.Quantity * item.UnitPriceSnapshot
            ));

        config.NewConfig<Order, OrderDetailsResponse>()
            .MapWith(src => new OrderDetailsResponse(
                src.Id,
                src.OrderNumber,
                src.Status,
                src.CreatedOn,
                src.PaymentMethod,
                src.Currency,
                src.EstimatedDeliveryFrom,
                src.EstimatedDeliveryTo,
                src.SubTotal,
                src.DiscountAmount,
                src.ShippingFee,
                src.TaxAmount,
                src.TotalAmount,
                new ShippingAddressResponse(
                    src.ShippingAddress.FullName,
                    src.ShippingAddress.Street,
                    src.ShippingAddress.City,
                    src.ShippingAddress.Governorate,
                    src.ShippingAddress.Country,
                    src.ShippingAddress.PostalCode,
                    src.ShippingAddress.PhoneNumber
                ),
                src.Items.Select(item => new OrderItemResponse(
                    item.Id,
                    CurrentLanguage.IsArabic ? item.ProductNameArSnapshot : item.ProductNameEnSnapshot,
                    CurrentLanguage.IsArabic ? item.VariantAttributesArSnapshot : item.VariantAttributesEnSnapshot,
                    item.UnitPriceSnapshot,
                    item.Quantity,
                    item.Quantity * item.UnitPriceSnapshot
                )).ToList()
            ));

        config.NewConfig<Order, OrderAdminResponse>()
            .MapWith(src => new OrderAdminResponse(
                src.Id,
                src.OrderNumber,
                src.ShippingAddress.FullName,
                src.Status.ToString(),
                src.Payments.OrderByDescending(x => x.CreatedOn)
                    .Select(x => x.Status.ToString())
                    .FirstOrDefault() ?? "Pending",
                src.CreatedOn,
                src.PaymentMethod.ToString(),
                src.SubTotal,
                src.TotalAmount,
                src.UserId
            ));

        config.NewConfig<OrderItem, OrderItemAdminResponse>()
            .Map(dest => dest.ProductName, src => CurrentLanguage.IsArabic ? src.ProductNameArSnapshot : src.ProductNameEnSnapshot)
            .Map(dest => dest.Variant, src => CurrentLanguage.IsArabic ? src.VariantAttributesArSnapshot : src.VariantAttributesEnSnapshot)
            .Map(dest => dest.Sku, src => src.SkuSnapshot)
            .Map(dest => dest.ImageUrl, src => ToPublicImageUrl(src.Product!.ProductImages
                .OrderBy(x => x.CreatedOn).Select(x => x.ImageUrl).FirstOrDefault()))
            .Map(dest => dest.UnitPrice, src => src.UnitPriceSnapshot)
            .Map(dest => dest.TotalPrice, src => src.Quantity * src.UnitPriceSnapshot);

        config.NewConfig<Order, OrderAdminDetailsResponse>()
            .Map(dest => dest.PaymentStatus, src => src.Payments
                .OrderByDescending(p => p.CreatedOn)
                .Select(p => (PaymentStatus?)p.Status)
                .FirstOrDefault() ?? PaymentStatus.Pending);


        config.NewConfig<CartItem, CartItemCheckoutInfo>();
        config.NewConfig<Address, ShippingAddressInfo>();

        #endregion
    }
}
