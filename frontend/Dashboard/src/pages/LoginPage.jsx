import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { homePathFor } from "../auth/access";
import BeanMark from "../components/BeanMark";
import Icon from "../components/Icon";
import { Field, FormError } from "../components/ui";

// Login errors from AuthService → a clear Arabic message
const LOGIN_ERRORS = {
  "User.InvalidCredentials": "الإيميل أو كلمة السر غلط.",
  "User.IsDisabled": "الحساب ده موقوف. كلّم الأدمن.",
  "User.LockedUser": "الحساب اتقفل مؤقتًا بعد محاولات غلط كتير. استنى ٥ دقايق أو اطلب من الأدمن يفكه.",
  "User.EmailIsNotConfirmed": "الإيميل لسه متأكدش.",
};

export default function LoginPage() {
  const { login, isLoggedIn, session } = useAuth();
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
      // a password that doesn't match the strong-password rule is rejected by the validator (400)
      // before the credentials are even checked — for the admin it just means "wrong password"
      setError(LOGIN_ERRORS[err.code] ?? (err.status === 400 ? LOGIN_ERRORS["User.InvalidCredentials"] : err.message));
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-form-wrap">
        <form className="login-form form-stack" onSubmit={handleSubmit}>
          <div className="sidebar-brand" style={{ padding: 0 }}>
            <BeanMark />
            <div>
              <strong>محمصة النيل</strong>
              <span>لوحة التحكم</span>
            </div>
          </div>
          <div>
            <h1>أهلًا بيك تاني 👋</h1>
            <p className="muted">سجّل دخول بحساب الأدمن عشان تدير المتجر.</p>
          </div>

          <FormError>{error}</FormError>

          <Field
            label="الإيميل"
            type="email"
            autoComplete="username"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label="كلمة السر"
            type="password"
            autoComplete="current-password"
            dir="ltr"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? "بنسجّل دخولك…" : "دخول"}
          </button>
        </form>
      </div>

      <aside className="login-side" aria-hidden="true">
        <div>
          <h2>كل المتجر في مكان واحد</h2>
          <p>تابع الطلبات، ظبّط المنتجات والأقسام، وحدد مين من فريقك يقدر يعمل إيه.</p>
        </div>
        <ul>
          <li>
            <Icon name="orders" /> الطلبات خطوة بخطوة: تجهيز ← شحن ← تسليم
          </li>
          <li>
            <Icon name="box" /> المنتجات والصور والمخزون
          </li>
          <li>
            <Icon name="shield" /> الأدوار والصلاحيات لفريقك
          </li>
        </ul>
      </aside>
    </div>
  );
}
