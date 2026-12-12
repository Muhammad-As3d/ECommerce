import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import { Field, FormError } from "../../components/Field";
import AuthCard from "./AuthCard";
import ResendConfirmation from "./ResendConfirmation";

// Only allow going back to our own pages after login (never an outside URL)
const safeReturnTo = (value) => (value && value.startsWith("/") && !value.startsWith("//") ? value : "/");

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth();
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
      // RequireConfirmedEmail = true on the backend
      if (err.code === "User.EmailIsNotConfirmed") setNeedsConfirmation(true);
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="تسجيل الدخول"
      subtitle="ادخل عشان تكمّل طلبك وتتابع طلباتك."
      footer={
        <>
          معندكش حساب؟ <Link to={`/auth/register?returnTo=${encodeURIComponent(returnTo)}`}>اعمل حساب جديد</Link>
        </>
      }
    >
      <form className="form-stack" onSubmit={handleSubmit}>
        <Field
          label="البريد الإلكتروني"
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="كلمة السر"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Link to="/auth/forgot-password" className="small-link">
          نسيت كلمة السر؟
        </Link>
        <FormError>{needsConfirmation ? "لازم تأكد الإيميل الأول. افتح اللينك اللي بعتناهولك." : error}</FormError>
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? "بندخّلك…" : "ادخل"}
        </button>
      </form>
      {needsConfirmation && <ResendConfirmation email={email.trim()} />}
    </AuthCard>
  );
}
