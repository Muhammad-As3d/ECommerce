import BeanMark from "../../components/BeanMark";

// Shared frame for every /auth page
export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="container auth-page">
      <div className="auth-card">
        <BeanMark className="auth-mark" />
        <h1>{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </div>
    </div>
  );
}
