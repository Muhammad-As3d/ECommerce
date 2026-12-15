import { useCallback, useMemo, useSyncExternalStore } from "react";
import { AuthContext } from "./AuthContext";
import { allows, canEnterDashboard } from "./access";
import { apiFetch, ApiError } from "../api/client";
import { getSession, sessionFromAuthResponse, setSession, subscribe } from "../api/session";
import { t } from "../i18n";

const revoke = (session) =>
  apiFetch("/Auth/revoke-refresh", {
    method: "POST",
    auth: false,
    body: { token: session.token, refreshToken: session.refreshToken },
  }).catch(() => {}); // if it fails we are logged out locally anyway

export default function AuthProvider({ children }) {
  // Re-render whenever the session changes — login, logout, or a silent token refresh in client.js
  const session = useSyncExternalStore(subscribe, getSession);

  // POST /Auth/login → AuthResponse. Then: is this account allowed into the dashboard?
  const login = useCallback(async (email, password) => {
    const response = await apiFetch("/Auth/login", { method: "POST", auth: false, body: { email, password } });
    const next = sessionFromAuthResponse(response);

    if (!canEnterDashboard(next)) {
      revoke(next);
      throw new ApiError(t("app.customerAccount"), 403);
    }

    setSession(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    const current = getSession();
    setSession(null);
    if (current) revoke(current);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isLoggedIn: !!session,
      login,
      logout,
      // can(P.usersAdd) → show the "New staff member" button?
      can: (permission) => allows(session, { permission }),
      // canSee(navItem) → show this screen?
      canSee: (rule) => allows(session, rule),
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
