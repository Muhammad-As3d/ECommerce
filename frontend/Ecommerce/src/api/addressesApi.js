import { apiFetch } from "./client";

// AddressesController — one address per user, [Authorize]

// → { fullName, addressResponse: { id, street, city, governorate, country, postalCode, phoneNumber, isDefault } | null }
export const getAddress = () => apiFetch("/api/v1/addresses", { auth: true });

// → new address id
export const createAddress = (address) =>
  apiFetch("/api/v1/addresses", { method: "POST", auth: true, body: address });

export const updateAddress = (address) =>
  apiFetch("/api/v1/addresses", { method: "PUT", auth: true, body: address });

export const deleteAddress = () => apiFetch("/api/v1/addresses", { method: "DELETE", auth: true });
