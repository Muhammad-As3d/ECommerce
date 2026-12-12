import { useState } from "react";
import { Link } from "react-router";
import { forgetPassword } from "../../api/authApi";
import { Field, FormError } from "../../components/Field";
import AuthCard from "./AuthCard";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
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
        title="شوف الإيميل"
        subtitle={`لو ${email} متسجّل عندنا، هيوصلك لينك تغيّر بيه كلمة السر.`}
        footer={<Link to="/auth/login">ارجع لتسجيل الدخول</Link>}
      />
    );
  }

  return (
    <AuthCard
      title="نسيت كلمة السر؟"
      subtitle="اكتب الإيميل بتاعك وهنبعتلك لينك تعمل بيه كلمة سر جديدة."
      footer={<Link to="/auth/login">ارجع لتسجيل الدخول</Link>}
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
        <FormError>{error}</FormError>
        <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
          {isSubmitting ? "بنبعت…" : "ابعت اللينك"}
        </button>
      </form>
    </AuthCard>
  );
}
