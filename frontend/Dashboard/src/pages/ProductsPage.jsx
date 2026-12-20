import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { P } from "../auth/access";
import { getCatalog, toggleProduct } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { useI18n } from "../i18n";
import { formatNumber, formatPrice } from "../utils/format";
import { CupMark } from "../components/Logo";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { Badge, ConfirmDialog, EmptyState, ErrorMessage, Loading, PageHeader, SearchInput, Switch } from "../components/ui";

export const LOW_STOCK = 5;

// Price and stock belong to the variants (roast / blend / weight), so a product row sums them up.
const totalStock = (product) => product.variants.reduce((sum, v) => sum + v.stock, 0);
const hasLowStock = (product) => product.variants.some((v) => v.stock <= LOW_STOCK);
const hasManyPrices = (product) => product.variants.some((v) => v.price !== product.minPrice);

// label = i18n key, translated when rendered
const VIEWS = [
  { key: "all", label: "products.viewAll" },
  { key: "active", label: "products.viewActive" },
  { key: "off", label: "products.viewOff" },
  { key: "low", label: "products.viewLow" },
];

export default function ProductsPage() {
  const { can } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, error, isLoading, reload, setData } = useApi(getCatalog, []);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [view, setView] = useState("all");
  const [toDisable, setToDisable] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // the catalog is loaded once, so search and filters work instantly in the browser
  const q = search.trim().toLowerCase();
  const products = (data?.products ?? []).filter(
    (p) =>
      (!q || p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)) &&
      (!categoryId || p.categoryId === categoryId) &&
      (view === "all" ||
        (view === "active" && p.isActive) ||
        (view === "off" && !p.isActive) ||
        (view === "low" && p.isActive && hasLowStock(p))),
  );

  async function toggle(product) {
    setToDisable(null);
    setBusyId(product.id);
    try {
      await toggleProduct(product.id);
      // update the row in place — no need to reload the whole catalog
      setData({
        ...data,
        products: data.products.map((p) => (p.id === product.id ? { ...p, isActive: !p.isActive } : p)),
      });
      toast.success(t(product.isActive ? "products.disabledToast" : "products.enabledToast", { name: product.name }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title={t("products.title")} subtitle={t("products.subtitle")}>
        {can(P.productAdd) && (
          <Link to="/products/new" className="btn btn-primary">
            <Icon name="plus" size={18} />
            {t("products.add")}
          </Link>
        )}
      </PageHeader>

      <div className="chips" role="group" aria-label={t("products.view")}>
        {VIEWS.map((v) => (
          <button key={v.key} type="button" className="chip" aria-pressed={view === v.key} onClick={() => setView(v.key)}>
            {t(v.label)}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder={t("products.searchPlaceholder")} label={t("products.searchLabel")} />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label={t("products.category")}>
          <option value="">{t("products.allCategories")}</option>
          {data?.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {data && <span className="muted small">{t("products.count", { count: formatNumber(products.length) })}</span>}
      </div>

      {isLoading && <Loading text={t("products.loading")} />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data && products.length === 0 && (
        <div className="table-wrap">
          <EmptyState
            icon="box"
            title={data.products.length ? t("products.emptyFilteredTitle") : t("products.emptyTitle")}
            text={data.products.length ? t("products.emptyFilteredText") : t("products.emptyText")}
          />
        </div>
      )}

      {products.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t("products.colProduct")}</th>
                <th>{t("products.colCategory")}</th>
                <th>{t("products.colPrice")}</th>
                <th>{t("products.colStock")}</th>
                <th>{t("products.colVisible")}</th>
                <th>
                  <span className="sr-only">{t("common.edit")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className={product.isActive ? "clickable" : "clickable is-off"}
                  onClick={() => navigate(`/products/${product.id}`, { state: { product } })}
                >
                  <td>
                    <div className="cell-main">
                      <span className="thumb">
                        {product.imageURLs?.[0] ? <img src={product.imageURLs[0]} alt="" /> : <CupMark />}
                      </span>
                      <div>
                        <strong>{product.name}</strong>
                        <span className="muted small">{t("products.variantCount", { count: formatNumber(product.variants.length) })}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.categoryName}</td>
                  <td className="money">
                    {hasManyPrices(product)
                      ? t("products.priceFrom", { price: formatPrice(product.minPrice) })
                      : formatPrice(product.minPrice)}
                  </td>
                  <td>
                    <Badge tone={hasLowStock(product) ? "warn" : "muted"}>{formatNumber(totalStock(product))}</Badge>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <Switch
                      checked={product.isActive}
                      disabled={busyId === product.id}
                      label={t("products.visibleLabel", { name: product.name })}
                      onChange={() => (product.isActive ? setToDisable(product) : toggle(product))}
                    />
                  </td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" aria-label={t("common.editName", { name: product.name })}>
                        <Icon name="edit" size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!toDisable}
        title={t("products.confirmTitle")}
        text={t("products.confirmText", { name: toDisable?.name })}
        confirmLabel={t("common.yesDisable")}
        danger
        onConfirm={() => toggle(toDisable)}
        onClose={() => setToDisable(null)}
      />
    </>
  );
}
