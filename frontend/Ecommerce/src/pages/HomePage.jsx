import { Link } from "react-router";
import { getProducts } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { useCategories } from "../hooks/useCategories";
import ProductGrid from "../components/ProductGrid";
import Icon from "../components/Icon";
import BeanMark from "../components/BeanMark";
import { ErrorMessage, Loading } from "../components/StateMessage";

// Every point here is something the backend really does (payment methods, shipping fee, status history).
const PERKS = [
  { icon: "cash", title: "ادفع عند الاستلام", text: "استلم البن وادفع للمندوب." },
  { icon: "card", title: "أو ادفع بالكارت", text: "دفع آمن عن طريق Paymob." },
  { icon: "truck", title: "شحن لكل المحافظات", text: "مصاريف الشحن ثابتة ٥٠ ج.م." },
  { icon: "route", title: "تابع طلبك", text: "تشوف طلبك وصل لفين خطوة بخطوة." },
];

export default function HomePage() {
  const { data: categories, error, isLoading, reload } = useCategories();

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-text">
          <h1>بن مصري على مزاجك</h1>
          <p>اختار البن اللي بتحبه من أقسامنا، واطلبه يوصلك لحد البيت.</p>
          <div className="hero-actions">
            <a href="#shop" className="btn btn-light">
              تسوق دلوقتي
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
          <BeanMark className="hero-bean" />
        </div>
      </section>

      <section className="perks" aria-label="ليه تطلب مننا">
        {PERKS.map((perk) => (
          <div key={perk.title} className="perk">
            <span className="perk-icon">
              <Icon name={perk.icon} size={26} />
            </span>
            <h2>{perk.title}</h2>
            <p>{perk.text}</p>
          </div>
        ))}
      </section>

      <div id="shop">
        {isLoading && <Loading text="بنجهّز الأقسام…" />}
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

  if (!isLoading && !error && data.items.length === 0) return null;

  return (
    <section className="shelf" aria-labelledby={`shelf-${category.id}`}>
      <header className="shelf-head">
        <h2 id={`shelf-${category.id}`}>{category.name}</h2>
        {data?.hasNextPage && (
          <Link to={`/category/${category.id}`} className="shelf-more">
            عرض الكل
          </Link>
        )}
      </header>
      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} />}
      {data && <ProductGrid products={data.items} />}
    </section>
  );
}
