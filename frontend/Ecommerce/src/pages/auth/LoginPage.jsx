import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { Field, FormError } from "../../components/Field";
import AuthCard from "./AuthCard";
import ResendConfirmation from "./ResendConfirmation";
import { useI18n } from "../../i18n";

// Only allow going back to our own pages after login (never an outside URL)
const safeReturnTo = (value) => (value && value.startsWith("/") && !value.startsWith("//") ? value : "/");

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get("returnTo"));

  const [email, setEmail] = useState(params.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoggedIn && !isSubmitting) return <Navigate to={returnTo} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setNeedsConfirmation(false);
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(returnTo, { replace: true });
    } catch (err) {
      // RequireConfirmedEmail = true on the backend. The code decides what we SHOW (the resend
      // button); the text itself comes translated from the API (err.message).
      if (err.code === "User.EmailIsNotConfirmed") setNeedsConfirmation(true);
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      title={t("auth.login.title")}
      subtitle={t("auth.login.subtitle")}
      footer={
        <>
          {t("auth.login.noAccount")}{" "}
          <Link to={`/auth/register?returnTo=${encodeURIComponent(returnTo)}`}>{t("auth.login.createAccount")}</Link>
        </>
      }
    >
      <form className="form-stack" onSubmit={handleSubmit}>
        <Field
          label={t("auth.email")}
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label={t("auth.password")}
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Link to="/auth/forgot-password" className="small-link">
          {t("auth.login.forgot")}
        </Link>
        <FormError>{error}</FormError>
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? t("auth.login.submitting") : t("auth.login.submit")}
        </button>
      </form>
      {needsConfirmation && <ResendConfirmation email={email.trim()} />}
    </AuthCard>
  );
}
