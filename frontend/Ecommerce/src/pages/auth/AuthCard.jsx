import Logo from "../../components/Logo";
import { useI18n } from "../../i18n";

// Shared frame for every /auth page: a dark brand side + the form side (stacked on a phone)
export default function AuthCard({ title, subtitle, children, footer }) {
  const { t } = useI18n();
  return (
    <div className="container auth-page">
      <div className="auth-card">
        <div className="auth-side">
          <Logo className="auth-mark" />
          <p className="brand-name">{t("brand.name")}</p>
          <p className="auth-side-note">{t("brand.tagline")}</p>
        </div>
        <div className="auth-form">
          <h1>{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
          {children}
          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
