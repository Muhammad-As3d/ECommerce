import { Link } from "react-router";
import { getProducts } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { useCategories } from "../hooks/useCategories";
import ProductGrid from "../components/ProductGrid";
import Icon from "../components/Icon";
import BeanMark from "../components/BeanMark";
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
    <div className="container">
      <section className="hero">
        <div className="hero-text">
          <h1>{t("home.heroTitle")}</h1>
          <p>{t("home.heroText")}</p>
          <div className="hero-actions">
            <a href="#shop" className="btn btn-light">
              {t("home.shopNow")}
            </a>
            {categories?.slice(0, 2).map((category) => (
              <Link key={category.id} to={`/category/${category.id}`} className="btn btn-ghost-light">
                {category.name}
              </Link>
            ))}
          </div>
        </div>
        {/* Decorative art card — swap the bean for a real photo later */}
        <div className="hero-art" aria-hidden="true">
          <span className="hero-ring" />
          <span className="hero-steam">
            <i />
            <i />
            <i />
          </span>
          <BeanMark className="hero-bean" />
          <BeanMark className="hero-bean-sm hero-bean-a" />
          <BeanMark className="hero-bean-sm hero-bean-b" />
        </div>
      </section>

      <section className="perks" aria-label={t("home.perksAria")}>
        {PERKS.map((perk, index) => (
          <div key={perk} className="perk" style={{ "--i": index }}>
            <span className="perk-icon">
              <Icon name={perk} size={26} />
            </span>
            <h2>{t(`home.perks.${perk}.title`)}</h2>
            <p>{t(`home.perks.${perk}.text`, { fee: formatPrice(SHIPPING_FEE) })}</p>
          </div>
        ))}
      </section>

      <div id="shop">
        {isLoading && <Loading text={t("home.loadingCategories")} />}
        {error && <ErrorMessage error={error} onRetry={reload} />}
        {categories?.map((category) => (
          <CategorySection key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}

// One block per category: first 4 products + "show all"
function CategorySection({ category }) {
  const { data, error, isLoading } = useApi(() => getProducts({ categoryId: category.id, pageSize: 4 }), [category.id]);
  const { t } = useI18n();

  if (!isLoading && !error && data.items.length === 0) return null;

  return (
    <section className="shelf" aria-labelledby={`shelf-${category.id}`}>
      <header className="shelf-head">
        <h2 id={`shelf-${category.id}`}>{category.name}</h2>
        {data?.hasNextPage && (
          <Link to={`/category/${category.id}`} className="shelf-more">
            {t("home.showAll")}
          </Link>
        )}
      </header>
      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} />}
      {data && <ProductGrid products={data.items} />}
    </section>
  );
}
