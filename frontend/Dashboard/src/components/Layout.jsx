// The frame around every dashboard page: sidebar (right) + the page itself (left).
// Each sidebar link shows only if the logged-in admin can use that screen (see auth/access.js).
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { NAV_ITEMS } from "../auth/access";
import BeanMark from "./BeanMark";
import Icon from "./Icon";

export default function Layout() {
  const { user, logout, canSee } = useAuth();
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
        <button type="button" className="icon-btn" aria-label="افتح القائمة" onClick={() => setMenuOpen(true)}>
          <Icon name="menu" />
        </button>
        لوحة التحكم
      </div>

      {menuOpen && (
        <button type="button" className="sidebar-backdrop" aria-label="اقفل القائمة" onClick={() => setMenuOpen(false)} />
      )}

      <aside className={menuOpen ? "sidebar is-open" : "sidebar"}>
        <Link to="/" className="sidebar-brand">
          <BeanMark />
          <div>
            <strong>محمصة النيل</strong>
            <span>لوحة التحكم</span>
          </div>
        </Link>

        <nav aria-label="أقسام لوحة التحكم">
          {groups.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group && canSee(item));
            if (items.length === 0) return null;
            return (
              <div key={group}>
                {group && <p className="nav-group-title">{group}</p>}
                {items.map((item) => (
                  <NavLink key={item.to} to={item.to} end={item.to === "/"} className="nav-link">
                    <Icon name={item.icon} />
                    {item.label}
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
          <button type="button" className="nav-link btn-ghost" onClick={logout} style={{ border: 0, background: "none" }}>
            <Icon name="logout" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
