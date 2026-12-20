import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../cart/CartContext";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { formatNumber } from "../utils/format";
import Icon from "./Icon";
import LanguageSwitch, { LanguagePills } from "./LanguageSwitch";
import Logo from "./Logo";
import { useI18n } from "../i18n";

// Desktop: one slim cream row — logo, links in the middle, then round buttons:
//          [AR|EN] (search) (account) (cart). The search box drops down under the row.
// Phone:   menu button, logo in the middle, search + cart. The links move into a side
//          drawer (<dialog>).
export default function Header() {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { t } = useI18n();
  const { pathname } = useLocation();

  const drawer = useRef(null);
  const searchInput = useRef(null);
  const [searchOpen, setSearchOpen] = useState(pathname === "/search");
  const scrolled = useScrolled();

  function toggleSearch() {
    // flushSync: the box must be on screen before we can put the cursor in it
    flushSync(() => setSearchOpen((open) => !open));
    searchInput.current?.focus();
  }

  const accountLabel = user ? t("header.greeting", { name: user.firstName }) : t("header.loginRegister");

  return (
    <header className={scrolled ? "site-header is-scrolled" : "site-header"}>
      <div className="header-main container">
        <button type="button" className="circle-btn phone-only" aria-label={t("header.openMenu")} onClick={() => drawer.current.showModal()}>
          <Icon name="menu" size={20} />
        </button>

        <Link to="/" className="brand" aria-label={t("brand.homeAria")}>
          <Logo className="brand-mark" />
        </Link>

        <nav className="category-nav" aria-label={t("header.categoriesAria")}>
          <NavLinks />
        </nav>

        <div className="header-actions">
          <LanguagePills />

          <button
            type="button"
            className="circle-btn"
            aria-label={t("header.searchAria")}
            aria-expanded={searchOpen}
            aria-controls="header-search"
            onClick={toggleSearch}
          >
            <Icon name={searchOpen ? "close" : "search"} size={19} />
          </button>

          <Link to={user ? "/account" : "/auth/login"} className="circle-btn header-account" title={accountLabel}>
            <Icon name="user" size={19} />
            <span className="visually-hidden">{accountLabel}</span>
          </Link>

          {/* itemCount comes from GET api/v1/carts */}
          <Link to="/cart" className="circle-btn header-cart" aria-label={t("header.cartAria", { count: formatNumber(itemCount) })}>
            <Icon name="cart" size={19} />
            {/* key = count → the badge remounts and "pops" every time the cart changes */}
            {itemCount > 0 && (
              <span key={itemCount} className="cart-count">
                {formatNumber(itemCount)}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* The search row slides open under the header (grid 0fr → 1fr). inert while closed so Tab skips it. */}
      <div id="header-search" className={searchOpen ? "header-search is-open" : "header-search"} inert={!searchOpen}>
        <div className="header-search-inner">
          <div className="container">
            <SearchBox inputRef={searchInput} onEscape={() => setSearchOpen(false)} />
          </div>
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
            <Logo className="brand-mark" label={t("brand.name")} />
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

// The thin navy strip above the header. The messages are written twice in one long row that
// slides forever; the second copy is hidden from screen readers so they hear each one once.
export function AnnouncementBar() {
  const { t } = useI18n();
  const items = t("announce.items");

  const row = (hidden) => (
    <ul className="announce-row" aria-hidden={hidden || undefined}>
      {items.map((text) => (
        <li key={text}>
          <Icon name="bean" size={14} />
          {text}
        </li>
      ))}
    </ul>
  );

  return (
    <aside className="announce" aria-label={t("announce.label")}>
      <div className="announce-track">
        {row(false)}
        {row(true)}
      </div>
    </aside>
  );
}

// true once the page is scrolled a little → the header gets its shadow
function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return scrolled;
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
function SearchBox({ inputRef, onEscape }) {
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
      <Icon name="search" size={20} />
      <input
        ref={inputRef}
        type="search"
        placeholder={t("header.searchPlaceholder")}
        aria-label={t("header.searchAria")}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onEscape()}
      />
      <button type="submit" className="btn btn-primary btn-sm">
        {t("header.searchButton")}
      </button>
    </form>
  );
}
