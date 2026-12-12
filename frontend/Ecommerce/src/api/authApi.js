import { apiFetch } from "./client";

// AuthController — route "/Auth"

// → AuthResponse { id, email, firstName, lastName, token, expiresIn, refreshToken, refreshTokenExpiration }
export const login = (email, password) =>
  apiFetch("/Auth/login", { method: "POST", body: { email, password } });

// → 204. The API emails a link to {FrontendUrl}/auth/confirm-email?userId=...&code=...
export const register = ({ firstName, lastName, email, password }) =>
  apiFetch("/Auth/register", { method: "POST", body: { firstName, lastName, email, password } });

// [FromQuery] on the backend, so userId and code go in the URL, not the body
export const confirmEmail = (userId, code) =>
  apiFetch(`/Auth/confirmation-email?userId=${encodeURIComponent(userId)}&code=${encodeURIComponent(code)}`, {
    method: "POST",
  });

export const resendConfirmationEmail = (email) =>
  apiFetch("/Auth/resend-confirmation-email", { method: "POST", body: { email } });

// The API emails a link to {FrontendUrl}/auth/reset-password?email=...&code=...
export const forgetPassword = (email) =>
  apiFetch("/Auth/forget-password", { method: "POST", body: { email } });

export const resetPassword = ({ email, code, newPassword }) =>
  apiFetch("/Auth/reset-password", { method: "POST", body: { email, code, newPassword } });

export const revokeRefreshToken = (token, refreshToken) =>
  apiFetch("/Auth/revoke-refresh", { method: "POST", body: { token, refreshToken } });
