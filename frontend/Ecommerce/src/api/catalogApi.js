import { apiFetch } from "./client";

// GET api/v1/categories → PaginatedList<CategoryResponse> { items: [{ id, name, description }] }
export async function getCategories() {
  const page = await apiFetch("/api/v1/categories?pageNumber=1&pageSize=100");
  return page.items;
}

// GET api/v1/products → PaginatedList<ProductResponse>
// items: [{ id, name, description, stock, modelYear, price, imageURLs }]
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
