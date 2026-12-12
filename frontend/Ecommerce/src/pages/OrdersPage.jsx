import { useState } from "react";
import { Link } from "react-router";
import { getOrders } from "../api/ordersApi";
import { useApi } from "../hooks/useApi";
import StatusBadge from "../components/StatusBadge";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { formatDate, formatNumber, formatPrice } from "../utils/format";

export default function OrdersPage() {
  const [pageNumber, setPageNumber] = useState(1);
  const { data, error, isLoading, reload } = useApi(() => getOrders(pageNumber, 10), [pageNumber]);

  return (
    <div className="container page">
      <header className="page-head">
        <h1>طلباتي</h1>
      </header>

      {isLoading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {data && data.items.length === 0 && (
        <div className="empty-state">
          <p>لسه ماطلبتش حاجة.</p>
          <Link to="/" className="btn btn-primary">
            ابدأ التسوق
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
                  <span className="muted">{formatNumber(order.itemCount)} منتج</span>
                  <strong>{formatPrice(order.totalAmount)}</strong>
                </Link>
              </li>
            ))}
          </ul>

          {data.totalPages > 1 && (
            <nav className="pager" aria-label="صفحات الطلبات">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={!data.hasPreviousPage}
                onClick={() => setPageNumber((n) => n - 1)}
              >
                السابق
              </button>
              <span>
                صفحة {formatNumber(data.pageNumber)} من {formatNumber(data.totalPages)}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={!data.hasNextPage}
                onClick={() => setPageNumber((n) => n + 1)}
              >
                التالي
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
