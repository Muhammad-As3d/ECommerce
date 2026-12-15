import { Link } from "react-router";
import BeanMark from "./BeanMark";
import { useI18n } from "../i18n";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <BeanMark className="brand-mark" />
          <div>
            <p className="brand-name">{t("brand.name")}</p>
            <p className="footer-note">{t("brand.tagline")}</p>
          </div>
        </div>
        <nav className="footer-links" aria-label={t("footer.linksAria")}>
          <Link to="/">{t("footer.shop")}</Link>
          <Link to="/cart">{t("footer.cart")}</Link>
          <Link to="/orders">{t("footer.orders")}</Link>
          <Link to="/account">{t("footer.account")}</Link>
        </nav>
      </div>
    </footer>
  );
}
