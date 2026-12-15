import { useState } from "react";
import { Link } from "react-router";
import { getOrders } from "../api/ordersApi";
import { useApi } from "../hooks/useApi";
import StatusBadge from "../components/StatusBadge";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { formatDate, formatNumber, formatPrice } from "../utils/format";
import { useI18n } from "../i18n";

export default function OrdersPage() {
  const [pageNumber, setPageNumber] = useState(1);
  const { t } = useI18n();
  const { data, error, isLoading, reload } = useApi(() => getOrders(pageNumber, 10), [pageNumber]);

  return (
    <div className="container page">
      <header className="page-head">
        <h1>{t("orders.title")}</h1>
      </header>

      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data && data.items.length === 0 && (
        <div className="empty-state">
          <p>{t("orders.empty")}</p>
          <Link to="/" className="btn btn-primary">
            {t("orders.startShopping")}
          </Link>
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <ul className="order-list">
            {data.items.map((order) => (
              <li key={order.id}>
                <Link to={`/orders/${order.id}`} className="order-row">
                  <span className="order-number" dir="ltr">
                    #{order.orderNumber}
                  </span>
                  <span className="muted">{formatDate(order.createdOn)}</span>
                  <StatusBadge status={order.status} />
                  <span className="muted">{t("orders.itemsCount", { count: formatNumber(order.itemCount) })}</span>
                  <strong>{formatPrice(order.totalAmount)}</strong>
                </Link>
              </li>
            ))}
          </ul>

          {data.totalPages > 1 && (
            <nav className="pager" aria-label={t("orders.pagerAria")}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={!data.hasPreviousPage}
                onClick={() => setPageNumber((n) => n - 1)}
              >
                {t("common.previous")}
              </button>
              <span>
                {t("common.pageOf", { page: formatNumber(data.pageNumber), total: formatNumber(data.totalPages) })}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={!data.hasNextPage}
                onClick={() => setPageNumber((n) => n + 1)}
              >
                {t("common.next")}
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
