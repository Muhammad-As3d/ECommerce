import { apiFetch, toQuery } from "./client";

// ---------- Categories — api/v1/Categories ----------

// GET → PaginatedList<CategoryResponse> { items: [{ id, name, description }] }
// ⚠ disabled categories are included too, and the response has no "isDeleted" flag.
export async function getAllCategories() {
  const page = await apiFetch(`/api/v1/categories${toQuery({ pageNumber: 1, pageSize: 100, sortColumn: "name" })}`);
  return page.items;
}

// POST { name, description } → 201 + new id      (Admin role)
export const createCategory = (body) => apiFetch("/api/v1/categories", { method: "POST", body });

// PUT { name, description } → 204                 (Admin role)
export const updateCategory = (id, body) => apiFetch(`/api/v1/categories/${id}`, { method: "PUT", body });

// PUT → 204. Flips IsDeleted. Fails with 400 "Category.CategoryHasProducts" if it still has products.
export const toggleCategory = (id) => apiFetch(`/api/v1/categories/${id}/toggle-status`, { method: "PUT" });

// GET → { id, name, description, products: ProductResponse[] }  — includes DISABLED products too
export const getCategoryProducts = (id) => apiFetch(`/api/v1/categories/${id}/products`);

// ---------- Products — api/v1/Products ----------

// GET ?categoryId&searchValue&pageNumber&pageSize → PaginatedList<ProductResponse>
// ProductResponse: { id, name, description, stock, modelYear, price, imageURLs }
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

// POST multipart/form-data → 201 + new id   (permission "product:add")
// Fields: CategoryId, Name, Description, Stock, ModelYear, Price, Images (repeat once per file, at least 1)
export function createProduct({ categoryId, name, description, stock, modelYear, price, images }) {
  const form = new FormData();
  form.append("CategoryId", categoryId);
  form.append("Name", name);
  form.append("Description", description);
  form.append("Stock", stock);
  if (modelYear) form.append("ModelYear", modelYear);
  form.append("Price", price);
  images.forEach((file) => form.append("Images", file));
  return apiFetch("/api/v1/products", { method: "POST", body: form });
}

// PUT JSON → 204   (Admin role)
// ⚠ categoryId must be the product's CURRENT category (the handler looks it up by id + categoryId),
//   so the category can't be changed from here.
export const updateProduct = (id, body) => apiFetch(`/api/v1/products/${id}`, { method: "PUT", body });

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
