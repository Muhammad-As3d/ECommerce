import { Link, useSearchParams } from "react-router";
import { confirmEmail } from "../../api/authApi";
import { useApi } from "../../hooks/useApi";
import { Loading } from "../../components/StateMessage";
import AuthCard from "./AuthCard";

// Opened from the email link: /auth/confirm-email?userId=...&code=...
export default function ConfirmEmailPage() {
  const [params] = useSearchParams();
  const userId = params.get("userId");
  const code = params.get("code");

  const { error, isLoading } = useApi(async () => {
    if (!userId || !code) throw new Error("اللينك ناقص. افتح اللينك من الإيميل تاني.");
    try {
      return await confirmEmail(userId, code);
    } catch (err) {
      // React StrictMode runs this twice in development: the second call says "already confirmed" — that's fine.
      if (err.code === "User.EmailAlreadyConfirmed") return null;
      throw err;
    }
  }, [userId, code]);

  if (isLoading) {
    return (
      <AuthCard title="بنأكد الإيميل…">
        <Loading text="لحظة واحدة" />
      </AuthCard>
    );
  }

  if (error) {
    return (
      <AuthCard title="ماقدرناش نأكد الإيميل" subtitle={error.message} footer={<Link to="/auth/login">تسجيل الدخول</Link>}>
        <p className="muted">ممكن يكون اللينك قديم. سجّل دخول وهنديك اختيار تبعت لينك جديد.</p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="الإيميل اتأكد" subtitle="حسابك جاهز. سجّل دخول وابدأ اطلب.">
      <Link to="/auth/login" className="btn btn-primary btn-block">
        تسجيل الدخول
      </Link>
    </AuthCard>
  );
}
