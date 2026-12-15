import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { formatNumber, formatPrice } from "../utils/format";
import BeanMark from "./BeanMark";
import Icon from "./Icon";
import LanguageSwitch from "./LanguageSwitch";
import { useI18n } from "../i18n";

export default function Header() {
  const { user } = useAuth();
  const { itemCount, total } = useCart();
  const { data: categories } = useCategories();
  const { t } = useI18n();

  return (
    <header className="site-header">
      <div className="header-main container">
        <Link to="/" className="brand" aria-label={t("brand.homeAria")}>
          <BeanMark className="brand-mark" />
          <span className="brand-name">{t("brand.name")}</span>
        </Link>

        <SearchBox />

        <div className="header-actions">
          <LanguageSwitch />

          <Link to={user ? "/account" : "/auth/login"} className="header-icon-link">
            <span className="icon-circle">
              <Icon name="user" />
            </span>
            <span className="header-icon-label">{user ? t("header.greeting", { name: user.firstName }) : t("header.loginRegister")}</span>
          </Link>

          {/* The pill = itemCount and total from GET api/v1/carts */}
          <Link to="/cart" className="cart-pill" aria-label={t("header.cartAria", { count: formatNumber(itemCount) })}>
            <span className="cart-pill-icon">
              <Icon name="cart" size={20} />
              {/* key = count → the badge remounts and "pops" every time the cart changes */}
              <span key={itemCount} className="cart-count">
                {formatNumber(itemCount)}
              </span>
            </span>
            <span className="cart-pill-total num">{formatPrice(total)}</span>
          </Link>
        </div>
      </div>

      <nav className="category-nav" aria-label={t("header.categoriesAria")}>
        <div className="container category-nav-inner">
          <NavLink to="/" end>
            {t("header.home")}
          </NavLink>
          {categories?.map((category) => (
            <NavLink key={category.id} to={`/category/${category.id}`}>
              {category.name}
            </NavLink>
          ))}
          {user && <NavLink to="/orders">{t("header.myOrders")}</NavLink>}
        </div>
      </nav>
    </header>
  );
}

// Live search: half a second after the user stops typing we open /search?q=…
// and SearchPage sends GET api/v1/products?searchValue=… — no need to press Enter.
// Enter still works and searches right away.
function SearchBox() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const debouncedQuery = useDebouncedValue(query.trim());
  const { t } = useI18n();

  const onSearchPage = pathname === "/search";
  const currentQ = onSearchPage ? (params.get("q") ?? "") : "";

  function goToResults(q) {
    if (!q || q === currentQ) return; // empty box or same search → no new request
    // replace: while typing on the results page, Back shouldn't step through "ب", "بن", "بن ت"…
    navigate(`/search?q=${encodeURIComponent(q)}`, { replace: onSearchPage });
  }

  useEffect(() => {
    goToResults(debouncedQuery);
    // run only when the debounced text changes, not when the page changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  function handleSubmit(event) {
    event.preventDefault();
    goToResults(query.trim());
  }

  return (
    <form className="search-box" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        placeholder={t("header.searchPlaceholder")}
        aria-label={t("header.searchAria")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" aria-label={t("header.searchButton")}>
        <Icon name="search" size={18} />
      </button>
    </form>
  );
}
