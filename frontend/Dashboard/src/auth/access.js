// Who can see what in the dashboard.
//
// The backend guards admin endpoints in two different ways:
//   [Authorize(Roles = "Admin")]   → orders, categories, product edit/toggle/images delete, banners list/edit/toggle/delete, roles
//   [HasPermission("user:getAll")] → users screens, product create, product images upload, banner create
// So every screen below says which one it needs, and the sidebar / buttons follow the same rule.
// That way the admin never clicks something that ends in "403 Forbidden".
import { t } from "../i18n";

export const ADMIN_ROLE = "Admin";

// Exact strings from Permissions.cs
export const P = {
  productAdd: "product:add",
  productAddImages: "product:add images",
  bannerAdd: "banner:add",
  usersGetAll: "user:getAll",
  usersGet: "user:get",
  usersAdd: "user:Add",
  usersUpdate: "user:update",
  usersDisable: "user:disable",
  usersUnlock: "user:unlock",
};

// Sidebar items. `role` = needs that role, `permission` = needs that permission (Admin has all of them).
// `label` / `group` are i18n keys (nav.orders, nav.groups.store) — the Layout translates them when it renders.
export const NAV_ITEMS = [
  { to: "/", label: "nav.home", icon: "home", group: "", role: ADMIN_ROLE },
  { to: "/orders", label: "nav.orders", icon: "orders", group: "store", role: ADMIN_ROLE },
  { to: "/products", label: "nav.products", icon: "box", group: "store", role: ADMIN_ROLE },
  { to: "/categories", label: "nav.categories", icon: "tag", group: "store", role: ADMIN_ROLE },
  { to: "/banners", label: "nav.banners", icon: "image", group: "store", role: ADMIN_ROLE },
  { to: "/users", label: "nav.users", icon: "users", group: "admin", permission: P.usersGetAll },
  { to: "/roles", label: "nav.roles", icon: "shield", group: "admin", role: ADMIN_ROLE },
];

// Can this session open this screen / press this button?
export function allows(session, rule) {
  if (!session) return false;
  if (session.roles.includes(ADMIN_ROLE)) return true; // the seeder gives Admin every permission
  if (rule.role) return session.roles.includes(rule.role);
  if (rule.permission) return session.permissions.includes(rule.permission);
  return true;
}

// Is this account allowed into the dashboard at all? (= it can open at least one screen)
export const canEnterDashboard = (session) => NAV_ITEMS.some((item) => allows(session, item));

// First screen this account can open — where to land after login.
export const homePathFor = (session) => NAV_ITEMS.find((item) => allows(session, item))?.to ?? "/";

// ---------- Permission names, grouped by the part before ":" ----------
// The words live in i18n (permissions.groups.* / permissions.labels.*), translated when read.
const GROUP_ORDER = ["product", "category", "banner", "order", "user", "cart", "address"];

// t() returns the key itself when there is no text → a permission we don't know shows its raw name
function translated(key, fallback) {
  const text = t(key);
  return text === key ? fallback : text;
}

export const permissionLabel = (permission) => translated(`permissions.labels.${permission}`, permission);

// Permissions the backend really checks today with [HasPermission].
// Everything else on the admin side is checked by the Admin role, so giving it to a custom role has no effect yet.
export const ENFORCED_PERMISSIONS = new Set(Object.values(P));

// ["product:add", "user:get", …] → [{ key: "product", label: "Products", items: [...] }, …]
export function groupPermissions(all) {
  const groups = new Map();
  for (const permission of all) {
    const key = permission.split(":")[0];
    if (!groups.has(key)) groups.set(key, { key, label: translated(`permissions.groups.${key}`, key), items: [] });
    groups.get(key).items.push(permission);
  }
  return [...groups.values()].sort((a, b) => GROUP_ORDER.indexOf(a.key) - GROUP_ORDER.indexOf(b.key));
}
