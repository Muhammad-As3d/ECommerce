import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { formatNumber, formatPrice } from "../utils/format";
import BeanMark from "./BeanMark";
import Icon from "./Icon";

export default function Header() {
  const { user } = useAuth();
  const { itemCount, total } = useCart();
  const { data: categories } = useCategories();

  return (
    <header className="site-header">
      <div className="header-main container">
        <Link to="/" className="brand" aria-label="محمصة النيل — الرئيسية">
          <BeanMark className="brand-mark" />
          <span className="brand-name">محمصة النيل</span>
        </Link>

        <SearchBox />

        <div className="header-actions">
          <Link to={user ? "/account" : "/auth/login"} className="header-icon-link">
            <span className="icon-circle">
              <Icon name="user" />
            </span>
            <span className="header-icon-label">{user ? `أهلاً ${user.firstName}` : "دخول / تسجيل"}</span>
          </Link>

          {/* The pill = itemCount and total from GET api/v1/carts */}
          <Link to="/cart" className="cart-pill" aria-label={`السلة، ${formatNumber(itemCount)} قطعة`}>
            <span className="cart-pill-icon">
              <Icon name="cart" size={20} />
              <span className="cart-count">{formatNumber(itemCount)}</span>
            </span>
            <span className="cart-pill-total">{formatPrice(total)}</span>
          </Link>
        </div>
      </div>

      <nav className="category-nav" aria-label="الأقسام">
        <div className="container category-nav-inner">
          <NavLink to="/" end>
            الرئيسية
          </NavLink>
          {categories?.map((category) => (
            <NavLink key={category.id} to={`/category/${category.id}`}>
              {category.name}
            </NavLink>
          ))}
          {user && <NavLink to="/orders">طلباتي</NavLink>}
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
        placeholder="دوّر على نوع البن…"
        aria-label="البحث عن المنتجات"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" aria-label="ابحث">
        <Icon name="search" size={18} />
      </button>
    </form>
  );
}
