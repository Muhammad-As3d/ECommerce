import { Navigate, useLocation } from "react-router";
import { useAuth } from "./AuthContext";
import { homePathFor } from "./access";
import { EmptyState } from "../components/ui";
import { useI18n } from "../i18n";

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
  const { t } = useI18n();
  if (canSee(rule)) return children;

  // the home screen is Admin-only: send staff with fewer rights to the first screen they can use
  const home = homePathFor(session);
  if (rule.to === "/" && home !== "/") return <Navigate to={home} replace />;

  return (
    <EmptyState icon="lock" title={t("app.noAccessTitle")} text={t("app.noAccessText")} />
  );
}
