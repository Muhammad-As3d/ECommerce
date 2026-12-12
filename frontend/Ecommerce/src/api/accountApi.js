import { apiFetch } from "./client";

// AccountController — route "/me", [Authorize]

// → { id, email, userName, firstName, lastName }
export const getProfile = () => apiFetch("/me", { auth: true });

export const updateProfile = (firstName, lastName) =>
  apiFetch("/me/info", { method: "PUT", auth: true, body: { firstName, lastName } });

export const changePassword = (currentPassword, newPassword) =>
  apiFetch("/me/change-password", { method: "PUT", auth: true, body: { currentPassword, newPassword } });
