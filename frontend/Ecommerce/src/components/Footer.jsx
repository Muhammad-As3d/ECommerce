import { Link } from "react-router";
import Logo from "./Logo";
import { useCategories } from "../hooks/useCategories";
import { getLocale, useI18n } from "../i18n";

export default function Footer() {
  const { t } = useI18n();
  const { data: categories } = useCategories(); // shared with the header → no extra request

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo className="footer-logo" />
          <div>
            <p className="brand-name">{t("brand.name")}</p>
            <p className="footer-note">{t("brand.tagline")}</p>
          </div>
        </div>

        {categories?.length > 0 && (
          <nav className="footer-links" aria-labelledby="footer-categories">
            <h2 id="footer-categories">{t("footer.categories")}</h2>
            {categories.slice(0, 8).map((category) => (
              <Link key={category.id} to={`/category/${category.id}`}>
                {category.name}
              </Link>
            ))}
          </nav>
        )}

        <nav className="footer-links" aria-labelledby="footer-links">
          <h2 id="footer-links">{t("footer.linksTitle")}</h2>
          <Link to="/">{t("footer.shop")}</Link>
          <Link to="/cart">{t("footer.cart")}</Link>
          <Link to="/orders">{t("footer.orders")}</Link>
          <Link to="/account">{t("footer.account")}</Link>
        </nav>
      </div>
      <p className="container footer-bottom">{t("footer.copyright", { year: new Date().toLocaleDateString(getLocale(), { year: "numeric" }) })}</p>
    </footer>
  );
}
