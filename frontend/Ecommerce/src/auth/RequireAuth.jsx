import { Navigate, useLocation } from "react-router";
import { useAuth } from "./AuthContext";

// Wrap a page that needs login. Not logged in → go to /auth/login and come back after.
export default function RequireAuth({ children }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    const returnTo = location.pathname + location.search;
    return <Navigate to={`/auth/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
  }

  return children;
}
