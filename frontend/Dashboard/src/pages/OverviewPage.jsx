// Home of the dashboard: "what needs my attention today?"
// There are no stats endpoints in the backend yet, so the numbers come from totalCount
// of the normal list endpoints (asking for the smallest page).
import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { P } from "../auth/access";
import { getAllCategories, getProducts } from "../api/catalogApi";
import { countOrders, getOrders } from "../api/ordersApi";
import { getUsers } from "../api/usersApi";
import { useApi } from "../hooks/useApi";
import { useI18n } from "../i18n";
import { formatDateTime, formatNumber, formatPrice } from "../utils/format";
import { statusShort, statusTone } from "../utils/orderStatus";
import Icon from "../components/Icon";
import OrderPanel from "../components/OrderPanel";
import { Badge, EmptyState, ErrorMessage, Loading } from "../components/ui";

export default function OverviewPage() {
  const { user, can } = useAuth();
  const { t } = useI18n();
  const [openOrder, setOpenOrder] = useState(null);
  const [version, setVersion] = useState(0);

  const stats = useApi(async () => {
    const [confirmed, processing, shipped, products, categories, users] = await Promise.all([
      countOrders("Confirmed"),
      countOrders("Processing"),
      countOrders("Shipped"),
      getProducts({ pageSize: 2 }).then((p) => p.totalCount),
      getAllCategories().then((c) => c.length),
      can(P.usersGetAll) ? getUsers({ pageSize: 2 }).then((p) => p.totalCount) : null,
    ]);
    return { confirmed, processing, shipped, products, categories, users };
  }, [version]);

  const latest = useApi(
    () => getOrders({ sortColumn: "createdon", isDescending: true, pageSize: 6 }).then((p) => p.items),
    [version],
  );

  const s = stats.data;

  return (
    <>
      <section className="welcome">
        <div>
          <h1>{t("overview.greeting", { name: user.firstName })}</h1>
          <p>
            {s?.confirmed > 0
              ? t("overview.newOrders", { count: formatNumber(s.confirmed) })
              : t("overview.noNewOrders")}
          </p>
        </div>
        <Link to="/orders?status=Confirmed" className="btn btn-light">
          <Icon name="orders" size={18} />
          {t("overview.openNew")}
        </Link>
      </section>

      {stats.error && <ErrorMessage error={stats.error} onRetry={stats.reload} />}

      <div className="stats">
        <Stat to="/orders?status=Confirmed" icon="bell" warn={s?.confirmed > 0} value={s?.confirmed} label={t("overview.statNew")} />
        <Stat to="/orders?status=Processing" icon="clock" value={s?.processing} label={t("overview.statProcessing")} />
        <Stat to="/orders?status=Shipped" icon="truck" value={s?.shipped} label={t("overview.statShipped")} />
        <Stat to="/products" icon="box" value={s?.products} label={t("overview.statProducts")} />
        <Stat to="/categories" icon="tag" value={s?.categories} label={t("overview.statCategories")} />
        {s?.users !== null && <Stat to="/users" icon="users" value={s?.users} label={t("overview.statUsers")} />}
      </div>

      <section className="card">
        <div className="card-title">
          <h2>{t("overview.latest")}</h2>
          <Link to="/orders" className="btn btn-ghost btn-sm">
            {t("overview.allOrders")}
          </Link>
        </div>

        {latest.isLoading && <Loading />}
        {latest.error && <ErrorMessage error={latest.error} onRetry={latest.reload} />}
        {latest.data?.length === 0 && <EmptyState icon="orders" title={t("overview.noOrders")} />}
        {latest.data?.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <tbody>
                {latest.data.map((order) => (
                  <tr key={order.id} className="clickable" onClick={() => setOpenOrder(order)}>
                    <td>
                      <strong className="mono">{order.orderNumber}</strong>
                    </td>
                    <td>{order.customerName}</td>
                    <td className="muted">{formatDateTime(order.createdOn)}</td>
                    <td className="money">{formatPrice(order.totalAmount)}</td>
                    <td>
                      <Badge tone={statusTone(order.status)}>{statusShort(order.status)}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {openOrder && (
        <OrderPanel order={openOrder} onClose={() => setOpenOrder(null)} onChanged={() => setVersion((v) => v + 1)} />
      )}
    </>
  );
}

function Stat({ to, icon, value, label, warn }) {
  return (
    <Link to={to} className="stat">
      <span className={warn ? "stat-icon is-warn" : "stat-icon"}>
        <Icon name={icon} size={24} />
      </span>
      <div>
        <strong>{value === undefined ? "…" : formatNumber(value)}</strong>
        <span>{label}</span>
      </div>
    </Link>
  );
}
