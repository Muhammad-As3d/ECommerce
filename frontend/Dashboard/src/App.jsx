import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import { RequireAccess, RequireLogin } from "./auth/Guards";
import { NAV_ITEMS } from "./auth/access";
import LoginPage from "./pages/LoginPage";
import OverviewPage from "./pages/OverviewPage";
import OrdersPage from "./pages/OrdersPage";
import ProductsPage from "./pages/ProductsPage";
import ProductFormPage from "./pages/ProductFormPage";
import CategoriesPage from "./pages/CategoriesPage";
import BannersPage from "./pages/BannersPage";
import UsersPage from "./pages/UsersPage";
import RolesPage from "./pages/RolesPage";
import RoleFormPage from "./pages/RoleFormPage";
import { EmptyState } from "./components/ui";
import { useI18n } from "./i18n";

// rule for a path = the sidebar item that owns it (so the sidebar and the routes never disagree)
const rule = (to) => NAV_ITEMS.find((item) => item.to === to);
const guard = (to, page) => <RequireAccess rule={rule(to)}>{page}</RequireAccess>;

// URL → page
export default function App() {
  const { t } = useI18n();
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />

      <Route
        element={
          <RequireLogin>
            <Layout />
          </RequireLogin>
        }
      >
        <Route index element={guard("/", <OverviewPage />)} />
        <Route path="orders" element={guard("/orders", <OrdersPage />)} />
        <Route path="products" element={guard("/products", <ProductsPage />)} />
        <Route path="products/new" element={guard("/products", <ProductFormPage />)} />
        <Route path="products/:productId" element={guard("/products", <ProductFormPage />)} />
        <Route path="categories" element={guard("/categories", <CategoriesPage />)} />
        <Route path="banners" element={guard("/banners", <BannersPage />)} />
        <Route path="users" element={guard("/users", <UsersPage />)} />
        <Route path="roles" element={guard("/roles", <RolesPage />)} />
        <Route path="roles/new" element={guard("/roles", <RoleFormPage />)} />
        <Route path="roles/:roleId" element={guard("/roles", <RoleFormPage />)} />
        <Route path="*" element={<EmptyState icon="alert" title={t("app.notFoundTitle")} text={t("app.notFoundText")} />} />
      </Route>
    </Routes>
  );
}
