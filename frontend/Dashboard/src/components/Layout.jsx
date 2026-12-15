// The frame around every dashboard page: sidebar (on the right in Arabic, on the left in English)
// + the page itself. Each sidebar link shows only if the logged-in admin can use that screen (see auth/access.js).
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { NAV_ITEMS } from "../auth/access";
import { useI18n } from "../i18n";
import BeanMark from "./BeanMark";
import Icon from "./Icon";
import LanguageSwitch from "./LanguageSwitch";

export default function Layout() {
  const { user, logout, canSee } = useAuth();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const [lastPath, setLastPath] = useState(pathname);

  // close the phone menu after moving to another page
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  const groups = [...new Set(NAV_ITEMS.map((item) => item.group))];
  const initials = `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}` || "A";

  return (
    <div className="shell">
      <div className="mobile-top">
        <button type="button" className="icon-btn" aria-label={t("nav.openMenu")} onClick={() => setMenuOpen(true)}>
          <Icon name="menu" />
        </button>
        {t("brand.dashboard")}
        <LanguageSwitch className="mobile-lang" />
      </div>

      {menuOpen && (
        <button type="button" className="sidebar-backdrop" aria-label={t("nav.closeMenu")} onClick={() => setMenuOpen(false)} />
      )}

      <aside className={menuOpen ? "sidebar is-open" : "sidebar"}>
        <Link to="/" className="sidebar-brand">
          <BeanMark />
          <div>
            <strong>{t("brand.name")}</strong>
            <span>{t("brand.dashboard")}</span>
          </div>
        </Link>

        <nav aria-label={t("nav.label")}>
          {groups.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group && canSee(item));
            if (items.length === 0) return null;
            return (
              <div key={group}>
                {group && <p className="nav-group-title">{t(`nav.groups.${group}`)}</p>}
                {items.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.to === "/"} className="nav-link">
                    <Icon name={item.icon} />
                    {t(item.label)}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="me">
            <span className="avatar" aria-hidden="true">
              {initials}
            </span>
            <div>
              <strong>
                {user.firstName} {user.lastName}
              </strong>
              <span>{user.email}</span>
            </div>
          </div>
          <LanguageSwitch />
          <button type="button" className="nav-link btn-ghost" onClick={logout} style={{ border: 0, background: "none" }}>
            <Icon name="logout" />
            {t("nav.logout")}
          </button>
        </div>
      </aside>

      <main className="content">
        {/* key = pathname → replays the enter animation on every page change */}
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
