import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { resetPassword } from "../../api/authApi";
import { Field, FormError, PasswordRules } from "../../components/Field";
import { isStrongPassword } from "../../utils/password";
import AuthCard from "./AuthCard";
import { useI18n } from "../../i18n";

// Opened from the email link: /auth/reset-password?email=...&code=...
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const code = params.get("code") ?? "";
  const { t } = useI18n();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!email || !code) {
    return (
      <AuthCard
        title={t("auth.reset.missingTitle")}
        subtitle={t("auth.reset.missingText")}
        footer={<Link to="/auth/forgot-password">{t("auth.reset.requestNew")}</Link>}
      />
    );
  }

  if (done) {
    return (
      <AuthCard title={t("auth.reset.doneTitle")} subtitle={t("auth.reset.doneText")}>
        <Link to={`/auth/login?email=${encodeURIComponent(email)}`} className="btn btn-primary btn-block">
          {t("common.login")}
        </Link>
      </AuthCard>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(password)) return setError(t("errors.passwordWeak"));
    if (password !== confirm) return setError(t("errors.passwordMismatch"));

    setIsSubmitting(true);
    try {
      await resetPassword({ email, code, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard title={t("auth.reset.title")} subtitle={email}>
      <form className="form-stack" onSubmit={handleSubmit}>
        <Field
          label={t("auth.newPassword")}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordRules password={password} />
        <Field
          label={t("auth.confirmPassword")}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <FormError>{error}</FormError>
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? t("common.saving") : t("auth.reset.submit")}
        </button>
      </form>
    </AuthCard>
  );
}
