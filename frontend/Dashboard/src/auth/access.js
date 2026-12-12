// Who can see what in the dashboard.
//
// The backend guards admin endpoints in two different ways:
//   [Authorize(Roles = "Admin")]   → orders, categories, product edit/toggle/images delete, roles
//   [HasPermission("user:getAll")] → users screens, product create, product images upload
// So every screen below says which one it needs, and the sidebar / buttons follow the same rule.
// That way the admin never clicks something that ends in "403 مش مسموح".

export const ADMIN_ROLE = "Admin";

// Exact strings from Permissions.cs
export const P = {
  productAdd: "product:add",
  productAddImages: "product:add images",
  usersGetAll: "user:getAll",
  usersGet: "user:get",
  usersAdd: "user:Add",
  usersUpdate: "user:update",
  usersDisable: "user:disable",
  usersUnlock: "user:unlock",
};

// Sidebar items. `role` = needs that role, `permission` = needs that permission (Admin has all of them).
export const NAV_ITEMS = [
  { to: "/", label: "الرئيسية", icon: "home", group: "", role: ADMIN_ROLE },
  { to: "/orders", label: "الطلبات", icon: "orders", group: "المتجر", role: ADMIN_ROLE },
  { to: "/products", label: "المنتجات", icon: "box", group: "المتجر", role: ADMIN_ROLE },
  { to: "/categories", label: "الأقسام", icon: "tag", group: "المتجر", role: ADMIN_ROLE },
  { to: "/users", label: "المستخدمين", icon: "users", group: "الإدارة", permission: P.usersGetAll },
  { to: "/roles", label: "الأدوار والصلاحيات", icon: "shield", group: "الإدارة", role: ADMIN_ROLE },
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

// ---------- Permission names in Arabic, grouped by the part before ":" ----------
export const PERMISSION_GROUPS = {
  product: "المنتجات",
  category: "الأقسام",
  order: "الطلبات",
  user: "المستخدمين",
  cart: "السلة",
  address: "العناوين",
};

const PERMISSION_LABELS = {
  "address:read": "عرض العناوين",
  "address:update": "تعديل العناوين",
  "address:delete": "حذف العناوين",
  "cart:read": "عرض السلة",
  "cart:add": "إضافة للسلة",
  "cart:remove": "حذف من السلة",
  "cart:update": "تعديل السلة",
  "cart:clear": "تفريغ السلة",
  "order:read": "عرض طلب",
  "order:read all": "عرض كل الطلبات",
  "order:read user": "عرض طلبات عميل",
  "order:checkout": "إتمام الشراء",
  "order:cancel": "إلغاء طلب",
  "order:process": "بدء تجهيز طلب",
  "order:ship": "شحن طلب",
  "order:deliver": "تأكيد التسليم",
  "order:status-history": "سجل حالة الطلب",
  "order:update": "تعديل طلب",
  "order:delete": "حذف طلب",
  "category:read": "عرض قسم",
  "category:read all": "عرض كل الأقسام",
  "category:read products": "عرض منتجات قسم",
  "category:update": "تعديل قسم",
  "category:add": "إضافة قسم",
  "category:toggle": "إيقاف / تفعيل قسم",
  "product:read": "عرض المنتجات",
  "product:add": "إضافة منتج",
  "product:update": "تعديل منتج",
  "product:toggle": "إيقاف / تفعيل منتج",
  "product:add images": "رفع صور منتج",
  "product:remove images": "حذف صور منتج",
  "user:getAll": "عرض كل المستخدمين",
  "user:get": "عرض مستخدم",
  "user:Add": "إضافة مستخدم",
  "user:update": "تعديل مستخدم",
  "user:disable": "إيقاف / تفعيل مستخدم",
  "user:unlock": "فك قفل مستخدم",
};

export const permissionLabel = (permission) => PERMISSION_LABELS[permission] ?? permission;

// Permissions the backend really checks today with [HasPermission].
// Everything else on the admin side is checked by the Admin role, so giving it to a custom role has no effect yet.
export const ENFORCED_PERMISSIONS = new Set(Object.values(P));

// ["product:add", "user:get", …] → [{ key: "product", label: "المنتجات", items: [...] }, …]
export function groupPermissions(all) {
  const groups = new Map();
  for (const permission of all) {
    const key = permission.split(":")[0];
    if (!groups.has(key)) groups.set(key, { key, label: PERMISSION_GROUPS[key] ?? key, items: [] });
    groups.get(key).items.push(permission);
  }
  const order = Object.keys(PERMISSION_GROUPS);
  return [...groups.values()].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}
