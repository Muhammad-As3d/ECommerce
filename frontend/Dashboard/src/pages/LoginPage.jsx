import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { homePathFor } from "../auth/access";
import BeanMark from "../components/BeanMark";
import Icon from "../components/Icon";
import LanguageSwitch from "../components/LanguageSwitch";
import { Field, FormError } from "../components/ui";
import { useI18n } from "../i18n";

export default function LoginPage() {
  const { login, isLoggedIn, session } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isLoggedIn) return <Navigate to={homePathFor(session)} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const next = await login(email.trim(), password);
      navigate(location.state?.from ?? homePathFor(next), { replace: true });
    } catch (err) {
      // Business errors (User.InvalidCredentials, User.IsDisabled, User.LockedUser…) come already
      // translated from POST /Auth/login → show err.message as-is.
      // One exception: a password that doesn't match the strong-password rule is rejected by the
      // validator (400 + field errors) before the credentials are even checked. Showing the password
      // rules on a LOGIN form would be confusing — for the admin it just means "wrong password".
      setError(err.fieldErrors ? t("login.invalidCredentials") : err.message);
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <LanguageSwitch className="login-lang" />
      <div className="login-form-wrap">
        <form className="login-form form-stack" onSubmit={handleSubmit}>
          <div className="sidebar-brand" style={{ padding: 0 }}>
            <BeanMark />
            <div>
              <strong>{t("brand.name")}</strong>
              <span>{t("brand.dashboard")}</span>
            </div>
          </div>
          <div>
            <h1>{t("login.welcome")}</h1>
            <p className="muted">{t("login.subtitle")}</p>
          </div>

          <FormError>{error}</FormError>

          <Field
            label={t("login.email")}
            type="email"
            autoComplete="username"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label={t("login.password")}
            type="password"
            autoComplete="current-password"
            dir="ltr"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? t("login.submitting") : t("login.submit")}
          </button>
        </form>
      </div>

      <aside className="login-side" aria-hidden="true">
        <div>
          <h2>{t("login.sideTitle")}</h2>
          <p>{t("login.sideText")}</p>
        </div>
        <ul>
          <li>
            <Icon name="orders" /> {t("login.featureOrders")}
          </li>
          <li>
            <Icon name="box" /> {t("login.featureProducts")}
          </li>
          <li>
            <Icon name="shield" /> {t("login.featureRoles")}
          </li>
        </ul>
      </aside>
    </div>
  );
}
