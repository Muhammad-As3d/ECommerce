import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { formatNumber, formatPrice } from "../utils/format";
import Icon from "./Icon";
import LanguageSwitch from "./LanguageSwitch";
import Logo from "./Logo";
import { useI18n } from "../i18n";

// Desktop: one white row — logo, category links, search, language, account, cart.
// Phone:   menu button, logo in the middle, search + cart buttons. The links move into a side
//          drawer (<dialog>) and the search box opens as a second row.
export default function Header() {
  const { user } = useAuth();
  const { itemCount, total } = useCart();
  const { t } = useI18n();
  const { pathname } = useLocation();

  const drawer = useRef(null);
  const searchInput = useRef(null);
  const [searchOpen, setSearchOpen] = useState(pathname === "/search");

  function toggleSearch() {
    // flushSync: the box must be on screen before we can put the cursor in it
    flushSync(() => setSearchOpen((open) => !open));
    searchInput.current?.focus();
  }

  return (
    <header className="site-header">
      <div className="header-main container">
        <button type="button" className="icon-btn phone-only" aria-label={t("header.openMenu")} onClick={() => drawer.current.showModal()}>
          <Icon name="menu" size={26} />
        </button>

        <Link to="/" className="brand" aria-label={t("brand.homeAria")}>
          <Logo className="brand-mark" />
          <span className="brand-name">{t("brand.name")}</span>
        </Link>

        <nav className="category-nav" aria-label={t("header.categoriesAria")}>
          <NavLinks />
        </nav>

        <SearchBox inputRef={searchInput} isOpen={searchOpen} />

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn phone-only"
            aria-label={t("header.searchAria")}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
          >
            <Icon name="search" size={24} />
          </button>

          <LanguageSwitch />

          <Link to={user ? "/account" : "/auth/login"} className="header-account">
            <Icon name="user" size={24} />
            <span className="header-account-label">
              {user ? t("header.greeting", { name: user.firstName }) : t("header.loginRegister")}
            </span>
          </Link>

          {/* itemCount and total come from GET api/v1/carts */}
          <Link to="/cart" className="header-cart" aria-label={t("header.cartAria", { count: formatNumber(itemCount) })}>
            <span className="header-cart-icon">
              <Icon name="cart" size={24} />
              {/* key = count → the badge remounts and "pops" every time the cart changes */}
              {itemCount > 0 && (
                <span key={itemCount} className="cart-count">
                  {formatNumber(itemCount)}
                </span>
              )}
            </span>
            {itemCount > 0 && <span className="header-cart-total num">{formatPrice(total)}</span>}
          </Link>
        </div>
      </div>

      {/* showModal() gives us focus trapping and Esc for free. A click on the dialog itself
          (not on its content) is a click on the dark backdrop → close. */}
      <dialog
        ref={drawer}
        className="menu-drawer"
        aria-label={t("header.menu")}
        onClick={(event) => event.target === event.currentTarget && drawer.current.close()}
      >
        <div className="menu-drawer-body">
          <div className="menu-drawer-head">
            <Logo className="brand-mark" />
            <span className="brand-name">{t("brand.name")}</span>
            <button type="button" className="icon-btn" aria-label={t("header.closeMenu")} onClick={() => drawer.current.close()}>
              <Icon name="close" size={24} />
            </button>
          </div>
          <nav className="menu-drawer-links" aria-label={t("header.categoriesAria")}>
            <NavLinks onNavigate={() => drawer.current.close()} />
          </nav>
          <LanguageSwitch />
        </div>
      </dialog>
    </header>
  );
}

// The same links for the desktop row and the phone drawer
function NavLinks({ onNavigate }) {
  const { user } = useAuth();
  const { data: categories } = useCategories();
  const { t } = useI18n();

  return (
    <>
      <NavLink to="/" end onClick={onNavigate}>
        {t("header.home")}
      </NavLink>
      {categories?.map((category) => (
        <NavLink key={category.id} to={`/category/${category.id}`} onClick={onNavigate}>
          {category.name}
        </NavLink>
      ))}
      {user && (
        <NavLink to="/orders" onClick={onNavigate}>
          {t("header.myOrders")}
        </NavLink>
      )}
    </>
  );
}

// Live search: half a second after the user stops typing we open /search?q=…
// and SearchPage sends GET api/v1/products?searchValue=… — no need to press Enter.
// Enter still works and searches right away.
function SearchBox({ inputRef, isOpen }) {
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
    <form className={isOpen ? "search-box is-open" : "search-box"} role="search" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        type="search"
        placeholder={t("header.searchPlaceholder")}
        aria-label={t("header.searchAria")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" aria-label={t("header.searchButton")}>
        <Icon name="search" size={20} />
      </button>
    </form>
  );
}
