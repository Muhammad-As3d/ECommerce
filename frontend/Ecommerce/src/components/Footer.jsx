import { Link } from "react-router";
import Logo from "./Logo";
import Icon from "./Icon";
import { Wave } from "./Decor";
import { useCategories } from "../hooks/useCategories";
import { getLocale, useI18n } from "../i18n";

// Deep navy, with a wave on top: brand + tagline, categories, links, and how to reach the shop.
export default function Footer() {
  const { t } = useI18n();
  const { data: categories } = useCategories(); // shared with the header → no extra request
  const phone = t("footer.phone");

  return (
    <footer className="site-footer">
      <Wave className="footer-wave" />
      <div className="footer-body">
        <div className="container footer-inner">
          <div className="footer-brand">
            <Logo className="footer-logo" label={t("brand.name")} />
            <p className="footer-slogan">{t("footer.slogan")}</p>
            <p>{t("footer.about")}</p>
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

          <address className="footer-contact" aria-labelledby="footer-contact">
            <h2 id="footer-contact">{t("footer.contactTitle")}</h2>
            <p>
              <Icon name="pin" size={18} />
              {t("footer.address")}
            </p>
            <p>
              <Icon name="phone" size={18} />
              <a href={`tel:${phone.replace(/\s/g, "")}`} dir="ltr">
                {phone}
              </a>
            </p>
            <p>
              <Icon name="truck" size={18} />
              {t("footer.delivery")}
            </p>
          </address>
        </div>

        <div className="container footer-bottom">
          <p>{t("footer.copyright", { year: new Date().toLocaleDateString(getLocale(), { year: "numeric" }) })}</p>
          <p className="footer-made">{t("footer.madeWith")}</p>
        </div>
      </div>
    </footer>
  );
}
