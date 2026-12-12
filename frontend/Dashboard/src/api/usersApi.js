import { apiFetch, toQuery } from "./client";

// ---------- Users — api/Users (no v1) — every endpoint checks a "user:*" permission ----------

// GET ?searchValue&role&isDisabled&pageNumber&pageSize → PaginatedList<UserResponse>
// UserResponse: { id, firstName, lastName, email, isDisabled, roles: ["Customer"] }
// ⚠ users who have the Admin role are not in this list.
export const getUsers = (filters) => apiFetch(`/api/Users${toQuery(filters)}`);

// POST { firstName, lastName, email, password, roles: [] } → 201 UserResponse (email already confirmed)
export const createUser = (body) => apiFetch("/api/Users", { method: "POST", body });

// PUT { firstName, lastName, email, roles: [] } → 204. Roles are REPLACED with the list you send.
export const updateUser = (id, body) => apiFetch(`/api/Users/${id}`, { method: "PUT", body });

// PUT → 204. Active ↔ disabled (a disabled user can't log in)
export const toggleUser = (id) => apiFetch(`/api/Users/${id}/toggle-status`, { method: "PUT" });

// PUT → 204. Clears the lock after 5 wrong passwords
export const unlockUser = (id) => apiFetch(`/api/Users/${id}/unlock`, { method: "PUT" });

// ---------- Roles — api/Roles (no v1) — Admin role ----------

// GET ?includeDisabled → [{ id, name, isDeleted }]   (Customer, the default role, is never listed)
export const getRoles = (includeDisabled = true) => apiFetch(`/api/Roles${toQuery({ includeDisabled })}`);

// GET → { id, name, isDeleted, permissions: [] }
export const getRole = (id) => apiFetch(`/api/Roles/${id}`);

// POST { name, permissions: [] } → 201 RoleDetailResponse
export const createRole = (body) => apiFetch("/api/Roles", { method: "POST", body });

// PUT { name, permissions: [] } → 204   (Admin and Customer can't be modified)
export const updateRole = (id, body) => apiFetch(`/api/Roles/${id}`, { method: "PUT", body });

// PUT → 204
export const toggleRole = (id) => apiFetch(`/api/Roles/${id}/toggle-status`, { method: "PUT" });

// GET → ["product:add", "user:get", …] every permission the system knows
export const getAllPermissions = () => apiFetch("/api/Roles/permissions");
