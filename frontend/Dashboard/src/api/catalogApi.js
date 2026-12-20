import { apiFetch, toQuery } from "./client";

// ---------- Categories — api/v1/Categories ----------

// GET → PaginatedList<CategoryResponse> { items: [{ id, name, description }] }
// name / description come already translated by the backend (Accept-Language: ar | en).
// ⚠ disabled categories are included too, and the response has no "isDeleted" flag.
export async function getAllCategories() {
  const page = await apiFetch(`/api/v1/categories${toQuery({ pageNumber: 1, pageSize: 100, sortColumn: "name" })}`);
  return page.items;
}

// GET → CategoryAdminResponse { id, nameEn, nameAr, descriptionEn, descriptionAr }   (Admin role)
// Both languages, for the edit form (the normal GET only returns the current language).
export const getCategoryForEdit = (id) => apiFetch(`/api/v1/categories/${id}/edit`);

// POST { nameEn, nameAr, descriptionEn, descriptionAr } → 201 + new id      (Admin role)
// ASP.NET binds JSON case-insensitively, so camelCase here = NameEn in CategoryRequest.
export const createCategory = (body) => apiFetch("/api/v1/categories", { method: "POST", body });

// PUT { nameEn, nameAr, descriptionEn, descriptionAr } → 204                 (Admin role)
export const updateCategory = (id, body) => apiFetch(`/api/v1/categories/${id}`, { method: "PUT", body });

// PUT → 204. Flips IsDeleted. Fails with 400 "Category.CategoryHasProducts" if it still has products.
export const toggleCategory = (id) => apiFetch(`/api/v1/categories/${id}/toggle-status`, { method: "PUT" });

// GET → { id, name, description, products: ProductResponse[] }  — includes DISABLED products too
export const getCategoryProducts = (id) => apiFetch(`/api/v1/categories/${id}/products`);

// ---------- Products — api/v1/Products ----------

// GET ?categoryId&searchValue&pageNumber&pageSize → PaginatedList<ProductResponse>
// ProductResponse: { id, categoryId, categoryName, name, description, imageURLs, minPrice, isInStock, variants }
//   (name/description translated)
// variants: [{ id, roastLevel, blendType, weightGrams, price, stock, sku }] — price and stock live here, not on the product
//   roastLevel: "Light" | "Medium" | "Dark" | null      blendType: "Plain" | "Spiced" | null
// ⚠ only ACTIVE products (the spec filters !IsDeleted).
export const getProducts = (filters) => apiFetch(`/api/v1/products${toQuery(filters)}`);

// Loads every active product of one category (pageSize max is 100, so keep asking while hasNextPage)
async function getActiveIds(categoryId) {
  const ids = new Set();
  let pageNumber = 1;
  for (;;) {
    const page = await getProducts({ categoryId, pageNumber, pageSize: 100 });
    page.items.forEach((p) => ids.add(p.id));
    if (!page.hasNextPage) return ids;
    pageNumber++;
  }
}

// The whole catalog for the admin, with what ProductResponse doesn't tell us: category + active/disabled.
// Workaround until the backend has an admin products endpoint:
//   categories/{id}/products  → ALL products of the category (active + disabled), and we know their categoryId
//   products?categoryId={id}  → only the active ones
//   in the first list but not the second → disabled
export async function getCatalog() {
  const categories = await getAllCategories();
  const perCategory = await Promise.all(
    categories.map(async (category) => {
      const [details, activeIds] = await Promise.all([getCategoryProducts(category.id), getActiveIds(category.id)]);
      return details.products.map((product) => ({
        ...product,
        categoryId: category.id,
        categoryName: category.name,
        isActive: activeIds.has(product.id),
      }));
    }),
  );
  return { categories, products: perCategory.flat() };
}

// GET → ProductAdminResponse   (Admin role)
// { id, categoryId, nameEn, nameAr, descriptionEn, descriptionAr, isDeleted, imageURLs, variants }
// Both languages + isDeleted (= disabled), for the edit form. Disabled products are returned too.
export const getProductForEdit = (id) => apiFetch(`/api/v1/products/${id}/edit`);

// POST multipart/form-data → 201 + new id   (permission "product:add")
// Fields (= ProductRequest): CategoryId, NameEn, NameAr, DescriptionEn, DescriptionAr,
//         Images (repeat once per file, at least 1),
//         Variants[0].RoastLevel, Variants[0].Price, Variants[1].RoastLevel… (at least 1 variant)
export function createProduct({ categoryId, nameEn, nameAr, descriptionEn, descriptionAr, variants, images }) {
  const form = new FormData();
  form.append("CategoryId", categoryId);
  form.append("NameEn", nameEn);
  form.append("NameAr", nameAr);
  form.append("DescriptionEn", descriptionEn);
  form.append("DescriptionAr", descriptionAr);
  // a form has no arrays of objects: ASP.NET rebuilds List<ProductVariantRequest> from the [index] in the names
  variants.forEach((variant, index) => {
    const name = `Variants[${index}]`;
    // null = "no roast / no blend": leave the field out
    if (variant.roastLevel) form.append(`${name}.RoastLevel`, variant.roastLevel);
    if (variant.blendType) form.append(`${name}.BlendType`, variant.blendType);
    form.append(`${name}.WeightGrams`, variant.weightGrams);
    form.append(`${name}.Price`, variant.price);
    form.append(`${name}.Stock`, variant.stock);
  });
  images.forEach((file) => form.append("Images", file));
  return apiFetch("/api/v1/products", { method: "POST", body: form });
}

// PUT JSON (= ProductUpdateRequest) { categoryId, nameEn, nameAr, descriptionEn, descriptionAr } → 204   (Admin role)
// Price and stock are saved through the variants endpoints below.
// ⚠ categoryId must be the product's CURRENT category (the handler looks it up by id + categoryId),
//   so the category can't be changed from here.
export const updateProduct = (id, body) => apiFetch(`/api/v1/products/${id}`, { method: "PUT", body });

// ---------- Variants of one product — api/v1/Products/{id}/variants   (Admin role) ----------
// body (= ProductVariantRequest): { roastLevel, blendType, weightGrams, price, stock }
// 409 "Product.VariantAlreadyExists" when the product already has the same roast + blend + weight.

// POST → 200 + new id
export const addVariant = (productId, body) => apiFetch(`/api/v1/products/${productId}/variants`, { method: "POST", body });

// PUT → 204
export const updateVariant = (productId, id, body) =>
  apiFetch(`/api/v1/products/${productId}/variants/${id}`, { method: "PUT", body });

// DELETE → 204. Soft delete (old orders still point to it). 409 "Product.LastVariant" for the only one left.
export const deleteVariant = (productId, id) =>
  apiFetch(`/api/v1/products/${productId}/variants/${id}`, { method: "DELETE" });

// PUT → 204. Flips IsDeleted: disabled products disappear from the storefront.   (Admin role)
export const toggleProduct = (id) => apiFetch(`/api/v1/products/${id}/toggle-status`, { method: "PUT" });

// POST multipart "Images" → 204   (permission "product:add images")
export function addProductImages(id, files) {
  const form = new FormData();
  files.forEach((file) => form.append("Images", file));
  return apiFetch(`/api/v1/products/${id}/images`, { method: "POST", body: form });
}

// DELETE → 204. Deletes ALL images of the product (there's no single-image delete yet).   (Admin role)
export const deleteProductImages = (id) => apiFetch(`/api/v1/products/${id}/images`, { method: "DELETE" });

// FileSettings.AllowedImagesExtensions
export const IMAGE_TYPES = ".jpg,.jpeg,.png,.webp,.avif";
