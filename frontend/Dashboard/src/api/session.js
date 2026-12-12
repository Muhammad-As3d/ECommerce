// The logged-in session lives here, outside React, so both React components
// and plain API functions (client.js) can read the current token.
// React subscribes to changes through useSyncExternalStore in AuthProvider.
import { readToken } from "../auth/jwt";

// separate key from the storefront ("nile.session"), so logging into the dashboard never logs a customer out
const STORAGE_KEY = "nile.admin.session";
const listeners = new Set();

function readStoredSession() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // keep it while the refresh token is still valid — the access token can be renewed
    if (stored && stored.refreshTokenExpiresAt > Date.now()) return stored;
  } catch {
    // corrupted value — ignore it
  }
  localStorage.removeItem(STORAGE_KEY);
  return null;
}

let session = readStoredSession();

export const getSession = () => session;

export function setSession(next) {
  session = next;
  if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  else localStorage.removeItem(STORAGE_KEY);
  listeners.forEach((listener) => listener());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// AuthResponse from /Auth/login and /Auth/refresh → what we keep in the browser
// roles + permissions are read from inside the JWT (see auth/jwt.js)
export function sessionFromAuthResponse(response) {
  const { roles, permissions } = readToken(response.token);
  return {
    roles,
    permissions,
    token: response.token,
    refreshToken: response.refreshToken,
    expiresAt: Date.now() + response.expiresIn * 60 * 1000, // expiresIn is in minutes (JwtOptions.ExpiryMinutes)
    refreshTokenExpiresAt: new Date(response.refreshTokenExpiration).getTime(),
    user: {
      id: response.id,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
    },
  };
}
