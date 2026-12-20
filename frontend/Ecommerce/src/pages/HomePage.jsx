import { Link } from "react-router";
import { getProducts } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { useCategories } from "../hooks/useCategories";
import ProductGrid from "../components/ProductGrid";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { formatPrice } from "../utils/format";
import { useI18n } from "../i18n";

// Every point here is something the backend really does (payment methods, shipping fee, status history).
// The icon name is also the key of its texts: home.perks.<icon>.title / .text
const PERKS = ["cash", "card", "truck", "route"];
const SHIPPING_FEE = 50; // ShippingFee in OrderCheckoutCommandHandler

export default function HomePage() {
  const { data: categories, error, isLoading, reload } = useCategories();
  const { t } = useI18n();

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>{t("home.heroTitle")}</h1>
            <p>{t("home.heroText")}</p>
            <a href="#shop" className="btn btn-light btn-lg">
              {t("home.shopNow")}
            </a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <Logo />
          </div>
        </div>
      </section>

      <div className="container" id="shop">
        {isLoading && <Loading text={t("home.loadingCategories")} />}
        {error && <ErrorMessage error={error} onRetry={reload} />}

        {categories?.length > 0 && (
          <section className="section" aria-labelledby="categories-title">
            <h2 id="categories-title" className="section-title">
              {t("home.categoriesTitle")}
            </h2>
            <ul className="category-tiles">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link to={`/category/${category.id}`} className="category-tile">
                    <Logo className="category-tile-art" />
                    <h3>{category.name}</h3>
                    {category.description && <p>{category.description}</p>}
                    <Icon name="arrow" size={26} className="flip-ltr" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {categories?.map((category) => (
          <CategorySection key={category.id} category={category} />
        ))}
      </div>

      <section className="why" aria-labelledby="why-title">
        <div className="container">
          <h2 id="why-title" className="section-title">
            {t("home.perksTitle")}
          </h2>
          <div className="why-grid">
            <div className="why-mark" aria-hidden="true">
              <Logo />
            </div>
            {PERKS.map((perk) => (
              <div key={perk} className="perk">
                <span className="perk-icon">
                  <Icon name={perk} size={28} />
                </span>
                <div>
                  <h3>{t(`home.perks.${perk}.title`)}</h3>
                  <p>{t(`home.perks.${perk}.text`, { fee: formatPrice(SHIPPING_FEE) })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

// One block per category: first 4 products + "show all"
function CategorySection({ category }) {
  const { data, error, isLoading } = useApi(() => getProducts({ categoryId: category.id, pageSize: 4 }), [category.id]);
  const { t } = useI18n();

  if (!isLoading && !error && data.items.length === 0) return null;

  return (
    <section className="section" aria-labelledby={`shelf-${category.id}`}>
      <h2 id={`shelf-${category.id}`} className="section-title">
        {category.name}
      </h2>
      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} />}
      {data && <ProductGrid products={data.items} />}
      {data?.hasNextPage && (
        <div className="center-row">
          <Link to={`/category/${category.id}`} className="btn btn-outline">
            {t("home.showAll")}
          </Link>
        </div>
      )}
    </section>
  );
}
