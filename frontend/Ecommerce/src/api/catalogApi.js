import { apiFetch } from "./client";

// GET api/v1/categories → PaginatedList<CategoryResponse> { items: [{ id, name, description }] }
export async function getCategories() {
  const page = await apiFetch("/api/v1/categories?pageNumber=1&pageSize=100");
  return page.items;
}

// GET api/v1/banners?position=HomeHero → [{ id, title, subtitle, imageUrl, mobileImageUrl, position, displayOrder }]
// Only the banners running right now, already sorted. position: HomeHero | HomeMiddle | HomeEnd
export function getBanners(position) {
  return apiFetch(`/api/v1/banners?${new URLSearchParams({ position })}`);
}

// GET api/v1/products → PaginatedList<ProductResponse>
// items: [{ id, categoryId, categoryName, name, description, imageURLs, minPrice, isInStock,
//           variants: [{ id, roastLevel, blendType, weightGrams, price, stock, sku }] }]
// categoryId is optional and goes in the query string (?categoryId=...), not the route.
export function getProducts({ categoryId, pageNumber = 1, pageSize = 12, search = "" } = {}) {
  const params = new URLSearchParams({ pageNumber, pageSize });
  if (categoryId) params.set("categoryId", categoryId);
  if (search) params.set("searchValue", search);
  return apiFetch(`/api/v1/products?${params}`);
}

// GET api/v1/products/{id} → ProductResponse
export function getProduct(id) {
  return apiFetch(`/api/v1/products/${id}`);
}
