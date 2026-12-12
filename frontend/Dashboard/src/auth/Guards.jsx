import { Navigate, useLocation } from "react-router";
import { useAuth } from "./AuthContext";
import { homePathFor } from "./access";
import { EmptyState } from "../components/ui";

// Not logged in → login page (and come back here after login)
export function RequireLogin({ children }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

// Logged in but this screen needs a role / permission the account doesn't have
export function RequireAccess({ rule, children }) {
  const { canSee, session } = useAuth();
  if (canSee(rule)) return children;

  // the home screen is Admin-only: send staff with fewer rights to the first screen they can use
  const home = homePathFor(session);
  if (rule.to === "/" && home !== "/") return <Navigate to={home} replace />;

  return (
    <EmptyState icon="lock" title="مش معاك صلاحية للصفحة دي" text="لو محتاجها، اطلب من الأدمن يضيفلك الصلاحية في دورك." />
  );
}
