import { useState } from "react";
import { Link } from "react-router";
import { register } from "../../api/authApi";
import { Field, FormError, PasswordRules } from "../../components/Field";
import { isStrongPassword } from "../../utils/password";
import AuthCard from "./AuthCard";
import ResendConfirmation from "./ResendConfirmation";

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState(null);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!isStrongPassword(form.password)) return setError("كلمة السر لسه ناقصها شروط.");
    if (form.password !== form.confirm) return setError("كلمتين السر مش زي بعض.");

    setIsSubmitting(true);
    try {
      const email = form.email.trim();
      await register({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), email, password: form.password });
      setRegisteredEmail(email);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  // After POST /Auth/register the API sends an email with the confirmation link
  if (registeredEmail) {
    return (
      <AuthCard
        title="فاضل خطوة واحدة"
        subtitle={`بعتنالك إيميل على ${registeredEmail}. افتح اللينك اللي فيه عشان تفعّل حسابك، وبعدها سجّل دخول.`}
        footer={<Link to={`/auth/login?email=${encodeURIComponent(registeredEmail)}`}>روح لتسجيل الدخول</Link>}
      >
        <ResendConfirmation email={registeredEmail} />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="حساب جديد"
      subtitle="اعمل حساب عشان تطلب وتتابع طلباتك."
      footer={
        <>
          عندك حساب؟ <Link to="/auth/login">سجّل دخول</Link>
        </>
      }
    >
      <form className="form-grid" onSubmit={handleSubmit}>
        <Field label="الاسم الأول" required minLength={3} maxLength={100} value={form.firstName} onChange={set("firstName")} />
        <Field label="اسم العيلة" required minLength={3} maxLength={100} value={form.lastName} onChange={set("lastName")} />
        <Field
          label="البريد الإلكتروني"
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          value={form.email}
          onChange={set("email")}
          className="span-2"
        />
        <Field
          label="كلمة السر"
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
          label="أكّد كلمة السر"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          value={form.confirm}
          onChange={set("confirm")}
          className="span-2"
        />
        <div className="span-2">
          <FormError>{error}</FormError>
          <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
            {isSubmitting ? "بنعمل الحساب…" : "اعمل الحساب"}
          </button>
        </div>
      </form>
    </AuthCard>
  );
}
