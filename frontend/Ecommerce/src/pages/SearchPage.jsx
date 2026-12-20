import { useSearchParams } from "react-router";
import { getProducts } from "../api/catalogApi";
import { useApi } from "../hooks/useApi";
import ProductGrid from "../components/ProductGrid";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { useI18n } from "../i18n";

// Products are no longer nested under a category (api/v1/products?searchValue=),
// so one request searches the whole catalog.
export default function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const { t } = useI18n();

  const { data, error, isLoading } = useApi(async () => {
    if (!q) return [];
    const page = await getProducts({ pageSize: 50, search: q });
    return page.items;
  }, [q]);

  return (
    <div className="container page">
      <header className="page-head is-centered">
        <h1>{t("search.title")}</h1>
        <p>{t("search.for", { q })}</p>
      </header>

      {isLoading && <Loading text={t("search.searching")} />}
      {error && <ErrorMessage error={error} />}
      {data && data.length === 0 && <p className="state">{t("search.empty")}</p>}
      {data && <ProductGrid products={data} />}
    </div>
  );
}
