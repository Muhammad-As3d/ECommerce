import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { resetPassword } from "../../api/authApi";
import { Field, FormError, PasswordRules } from "../../components/Field";
import { isStrongPassword } from "../../utils/password";
import AuthCard from "./AuthCard";

// Opened from the email link: /auth/reset-password?email=...&code=...
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const code = params.get("code") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!email || !code) {
    return (
      <AuthCard
        title="اللينك ناقص"
        subtitle="افتح اللينك من الإيميل تاني، أو اطلب لينك جديد."
        footer={<Link to="/auth/forgot-password">اطلب لينك جديد</Link>}
      />
    );
  }

  if (done) {
    return (
      <AuthCard title="كلمة السر اتغيّرت" subtitle="سجّل دخول بكلمة السر الجديدة.">
        <Link to={`/auth/login?email=${encodeURIComponent(email)}`} className="btn btn-primary btn-block">
          تسجيل الدخول
        </Link>
      </AuthCard>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(password)) return setError("كلمة السر لسه ناقصها شروط.");
    if (password !== confirm) return setError("كلمتين السر مش زي بعض.");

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
    <AuthCard title="كلمة سر جديدة" subtitle={email}>
      <form className="form-stack" onSubmit={handleSubmit}>
        <Field
          label="كلمة السر الجديدة"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordRules password={password} />
        <Field
          label="أكّد كلمة السر"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <FormError>{error}</FormError>
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? "بنحفظ…" : "احفظ كلمة السر"}
        </button>
      </form>
    </AuthCard>
  );
}
