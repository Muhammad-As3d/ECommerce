import { useState } from "react";
import { Link } from "react-router";
import { register } from "../../api/authApi";
import { fieldError } from "../../api/client";
import { Field, FormError, PasswordRules } from "../../components/Field";
import { isStrongPassword } from "../../utils/password";
import AuthCard from "./AuthCard";
import ResendConfirmation from "./ResendConfirmation";
import { useI18n } from "../../i18n";

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState(null);
  const { t } = useI18n();

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(form.password)) return setError({ message: t("errors.passwordWeak") });
    if (form.password !== form.confirm) return setError({ message: t("errors.passwordMismatch") });

    setIsSubmitting(true);
    try {
      const email = form.email.trim();
      await register({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), email, password: form.password });
      setRegisteredEmail(email);
    } catch (err) {
      // 400 validation → err.fieldErrors (shown under each input); anything else
      // (e.g. "User.DuplicatedEmail") → err.message, already translated by the API
      setError(err);
    } finally {
      setIsSubmitting(false);
    }
  }

  // After POST /Auth/register the API sends an email with the confirmation link
  if (registeredEmail) {
    return (
      <AuthCard
        title={t("auth.register.oneStepTitle")}
        subtitle={t("auth.register.oneStepText", { email: registeredEmail })}
        footer={<Link to={`/auth/login?email=${encodeURIComponent(registeredEmail)}`}>{t("auth.register.goToLogin")}</Link>}
      >
        <ResendConfirmation email={registeredEmail} />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t("auth.register.title")}
      subtitle={t("auth.register.subtitle")}
      footer={
        <>
          {t("auth.register.haveAccount")} <Link to="/auth/login">{t("auth.register.login")}</Link>
        </>
      }
    >
      <form className="form-grid" onSubmit={handleSubmit}>
        <Field
          label={t("auth.firstName")}
          required
          minLength={3}
          maxLength={100}
          value={form.firstName}
          onChange={set("firstName")}
          error={fieldError(error, "firstName")}
        />
        <Field
          label={t("auth.lastName")}
          required
          minLength={3}
          maxLength={100}
          value={form.lastName}
          onChange={set("lastName")}
          error={fieldError(error, "lastName")}
        />
        <Field
          label={t("auth.email")}
          error={fieldError(error, "email")}
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          value={form.email}
          onChange={set("email")}
          className="span-2"
        />
        <Field
          label={t("auth.password")}
          error={fieldError(error, "password")}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={form.password}
          onChange={set("password")}
          className="span-2"
        />
        <div className="span-2">
          <PasswordRules password={form.password} />
        </div>
        <Field
          label={t("auth.confirmPassword")}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={form.confirm}
          onChange={set("confirm")}
          className="span-2"
        />
        <div className="span-2">
          {/* field errors are already under their inputs; show the rest here */}
          <FormError>{error && !error.fieldErrors ? error.message : null}</FormError>
          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? t("auth.register.submitting") : t("auth.register.submit")}
          </button>
        </div>
      </form>
    </AuthCard>
  );
}
