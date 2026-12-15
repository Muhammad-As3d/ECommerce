import { useState } from "react";
import { useSearchParams } from "react-router";
import { countOrders, getOrders } from "../api/ordersApi";
import { useApi } from "../hooks/useApi";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useI18n } from "../i18n";
import { formatDateTime, formatNumber, formatPrice } from "../utils/format";
import { nextAction, paymentMethodLabel, STATUS_FILTERS, statusShort, statusTone } from "../utils/orderStatus";
import Icon from "../components/Icon";
import OrderPanel from "../components/OrderPanel";
import { Badge, EmptyState, ErrorMessage, Loading, PageHeader, Pagination, SearchInput } from "../components/ui";

const PAGE_SIZE = 15;
const ACTION_STATUSES = ["Confirmed", "Processing", "Shipped"]; // statuses that wait for the admin

export default function OrdersPage() {
  const { t } = useI18n();
  // ?status=Confirmed in the URL → the overview page can link straight to "new orders"
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";

  const [orderNumber, setOrderNumber] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [openOrder, setOpenOrder] = useState(null);
  const [version, setVersion] = useState(0); // +1 after an action → reload table and counts

  const debouncedNumber = useDebouncedValue(orderNumber.trim());
  const filtersKey = `${status}|${debouncedNumber}|${startDate}|${endDate}`;
  const [lastFilters, setLastFilters] = useState(filtersKey);
  if (filtersKey !== lastFilters) {
    setLastFilters(filtersKey); // new filter → back to page 1
    setPageNumber(1);
  }

  const { data, error, isLoading, reload } = useApi(
    () =>
      getOrders({
        orderStatus: status,
        orderNumber: debouncedNumber,
        startDate,
        endDate,
        sortColumn: "createdon",
        isDescending: true,
        pageNumber,
        pageSize: PAGE_SIZE,
      }),
    [filtersKey, pageNumber, version],
  );

  // little numbers on the chips: how many orders wait in each step
  const counts = useApi(
    async () => Object.fromEntries(await Promise.all(ACTION_STATUSES.map(async (s) => [s, await countOrders(s)]))),
    [version],
  );

  function pickStatus(next) {
    setParams(next ? { status: next } : {}, { replace: true });
  }

  const hasFilters = status || debouncedNumber || startDate || endDate;

  return (
    <>
      <PageHeader title={t("orders.title")} subtitle={t("orders.subtitle")} />

      <div className="chips" role="group" aria-label={t("orders.filterByStatus")}>
        <button type="button" className="chip" aria-pressed={!status} onClick={() => pickStatus("")}>
          {t("common.all")}
        </button>
        {STATUS_FILTERS.map((s) => (
          <button key={s} type="button" className="chip" aria-pressed={status === s} onClick={() => pickStatus(s)}>
            {statusShort(s)}
            {counts.data?.[s] > 0 && <span className="badge tone-info">{formatNumber(counts.data[s])}</span>}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <SearchInput value={orderNumber} onChange={setOrderNumber} placeholder={t("orders.searchPlaceholder")} label={t("orders.searchLabel")} />
        <label className="small muted">
          {t("orders.from")}{" "}
          <input type="date" value={startDate} max={endDate || undefined} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <label className="small muted">
          {t("orders.to")} <input type="date" value={endDate} min={startDate || undefined} onChange={(e) => setEndDate(e.target.value)} />
        </label>
        {hasFilters && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              pickStatus("");
              setOrderNumber("");
              setStartDate("");
              setEndDate("");
            }}
          >
            {t("orders.clearFilters")}
          </button>
        )}
      </div>

      {error && <ErrorMessage error={error} onRetry={reload} />}
      {isLoading && !data && <Loading text={t("orders.loading")} />}

      {data && data.items.length === 0 && (
        <div className="table-wrap">
          <EmptyState
            icon="orders"
            title={hasFilters ? t("orders.emptyFilteredTitle") : t("orders.emptyTitle")}
            text={hasFilters ? t("orders.emptyFilteredText") : t("orders.emptyText")}
          />
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{t("orders.colNumber")}</th>
                  <th>{t("orders.colCustomer")}</th>
                  <th>{t("orders.colDate")}</th>
                  <th>{t("orders.colPayment")}</th>
                  <th>{t("orders.colTotal")}</th>
                  <th>{t("orders.colStatus")}</th>
                  <th>
                    <span className="sr-only">{t("orders.colNext")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((order) => {
                  const next = nextAction(order.status);
                  return (
                    <tr key={order.id} className="clickable" onClick={() => setOpenOrder(order)}>
                      <td>
                        <strong className="mono">{order.orderNumber}</strong>
                      </td>
                      <td>{order.customerName}</td>
                      <td className="muted">{formatDateTime(order.createdOn)}</td>
                      <td>{paymentMethodLabel(order.paymentMethod)}</td>
                      <td className="money">{formatPrice(order.totalAmount)}</td>
                      <td>
                        <Badge tone={statusTone(order.status)}>{statusShort(order.status)}</Badge>
                      </td>
                      <td>
                        <div className="row-actions">
                          {next ? (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenOrder(order);
                              }}
                            >
                              <Icon name={next.icon} size={16} />
                              {next.label}
                            </button>
                          ) : (
                            <button type="button" className="icon-btn" aria-label={t("orders.open", { number: order.orderNumber })}>
                              <Icon name="eye" size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={data} onPageChange={setPageNumber} />
        </>
      )}

      {openOrder && (
        <OrderPanel order={openOrder} onClose={() => setOpenOrder(null)} onChanged={() => setVersion((v) => v + 1)} />
      )}
    </>
  );
}
