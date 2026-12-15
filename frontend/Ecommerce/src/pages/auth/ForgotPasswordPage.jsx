import { useState } from "react";
import { Link } from "react-router";
import { forgetPassword } from "../../api/authApi";
import { Field, FormError } from "../../components/Field";
import AuthCard from "./AuthCard";
import { useI18n } from "../../i18n";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const { t } = useI18n();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await forgetPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (sent) {
    return (
      <AuthCard
        title={t("auth.forgot.sentTitle")}
        subtitle={t("auth.forgot.sentText", { email })}
        footer={<Link to="/auth/login">{t("auth.backToLogin")}</Link>}
      />
    );
  }

  return (
    <AuthCard
      title={t("auth.forgot.title")}
      subtitle={t("auth.forgot.subtitle")}
      footer={<Link to="/auth/login">{t("auth.backToLogin")}</Link>}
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
        <FormError>{error}</FormError>
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? t("auth.forgot.sending") : t("auth.forgot.submit")}
        </button>
      </form>
    </AuthCard>
  );
}
