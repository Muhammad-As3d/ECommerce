import { useCallback, useMemo, useSyncExternalStore } from "react";
import { AuthContext } from "./AuthContext";
import * as authApi from "../api/authApi";
import { getSession, sessionFromAuthResponse, setSession, subscribe } from "../api/session";

export default function AuthProvider({ children }) {
  // Re-render whenever the session changes — login, logout, or a silent token refresh in client.js
  const session = useSyncExternalStore(subscribe, getSession);

  const login = useCallback(async (email, password) => {
    const response = await authApi.login(email, password);
    setSession(sessionFromAuthResponse(response));
  }, []);

  const logout = useCallback(async () => {
    const current = getSession();
    setSession(null);
    if (current) {
      // tell the API to kill the refresh token too; if it fails we are logged out locally anyway
      authApi.revokeRefreshToken(current.token, current.refreshToken).catch(() => {});
    }
  }, []);

  // after PUT /me/info, keep the name in the header in sync
  const updateUser = useCallback((changes) => {
    const current = getSession();
    if (current) setSession({ ...current, user: { ...current.user, ...changes } });
  }, []);

  const value = useMemo(
    () => ({ user: session?.user ?? null, isLoggedIn: !!session, login, logout, updateUser }),
    [session, login, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
