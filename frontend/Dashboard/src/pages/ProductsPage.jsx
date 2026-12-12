import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { P } from "../auth/access";
import { getCatalog, toggleProduct } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import { formatNumber, formatPrice } from "../utils/format";
import BeanMark from "../components/BeanMark";
import Icon from "../components/Icon";
import { useToast } from "../components/Toast";
import { Badge, ConfirmDialog, EmptyState, ErrorMessage, Loading, PageHeader, SearchInput, Switch } from "../components/ui";

export const LOW_STOCK = 5;

const VIEWS = [
  { key: "all", label: "الكل" },
  { key: "active", label: "ظاهر في المتجر" },
  { key: "off", label: "موقوف" },
  { key: "low", label: "المخزون قرّب يخلص" },
];

export default function ProductsPage() {
  const { can } = useAuth();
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
        (view === "low" && p.isActive && p.stock <= LOW_STOCK)),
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
      toast.success(product.isActive ? `"${product.name}" اتوقف ومش هيظهر في المتجر` : `"${product.name}" رجع يظهر في المتجر`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader title="المنتجات" subtitle="المنتج الموقوف بيختفي من المتجر بس مش بيتمسح، وتقدر ترجّعه في أي وقت.">
        {can(P.productAdd) && (
          <Link to="/products/new" className="btn btn-primary">
            <Icon name="plus" size={18} />
            إضافة منتج
          </Link>
        )}
      </PageHeader>

      <div className="chips" role="group" aria-label="عرض">
        {VIEWS.map((v) => (
          <button key={v.key} type="button" className="chip" aria-pressed={view === v.key} onClick={() => setView(v.key)}>
            {v.label}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder="اسم المنتج…" label="البحث في المنتجات" />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} aria-label="القسم">
          <option value="">كل الأقسام</option>
          {data?.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {data && <span className="muted small">{formatNumber(products.length)} منتج</span>}
      </div>

      {isLoading && <Loading text="بنجيب المنتجات…" />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data && products.length === 0 && (
        <div className="table-wrap">
          <EmptyState
            icon="box"
            title={data.products.length ? "مفيش منتجات بالفلتر ده" : "لسه مفيش منتجات"}
            text={data.products.length ? "جرّب تغيّر البحث أو القسم." : "ابدأ بإضافة أول منتج للمتجر."}
          />
        </div>
      )}

      {products.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>المنتج</th>
                <th>القسم</th>
                <th>السعر</th>
                <th>المخزون</th>
                <th>ظاهر في المتجر</th>
                <th>
                  <span className="sr-only">تعديل</span>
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
                        {product.imageURLs?.[0] ? <img src={product.imageURLs[0]} alt="" /> : <BeanMark />}
                      </span>
                      <div>
                        <strong>{product.name}</strong>
                        <span className="muted small">{product.modelYear ? `موديل ${product.modelYear}` : ""}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.categoryName}</td>
                  <td className="money">{formatPrice(product.price)}</td>
                  <td>
                    <Badge tone={product.stock <= LOW_STOCK ? "warn" : "muted"}>{formatNumber(product.stock)}</Badge>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <Switch
                      checked={product.isActive}
                      disabled={busyId === product.id}
                      label={`${product.name} ظاهر في المتجر`}
                      onChange={() => (product.isActive ? setToDisable(product) : toggle(product))}
                    />
                  </td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" aria-label={`تعديل ${product.name}`}>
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
        title="توقف المنتج ده؟"
        text={`"${toDisable?.name}" هيختفي من المتجر ومحدش هيقدر يطلبه، لحد ما ترجّعه تاني من هنا.`}
        confirmLabel="أيوه، وقّفه"
        danger
        onConfirm={() => toggle(toDisable)}
        onClose={() => setToDisable(null)}
      />
    </>
  );
}
