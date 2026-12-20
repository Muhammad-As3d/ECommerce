import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getProducts } from "../api/catalogApi";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import ProductGrid from "../components/ProductGrid";
import { ErrorMessage, Loading } from "../components/StateMessage";
import { formatNumber } from "../utils/format";
import { useI18n } from "../i18n";

const PAGE_SIZE = 12;

export default function CategoryPage() {
  const { categoryId } = useParams();
  // key = categoryId → moving to another category starts a fresh page (page 1, empty search)
  return <CategoryProducts key={categoryId} categoryId={categoryId} />;
}

function CategoryProducts({ categoryId }) {
  const { data: categories } = useCategories();
  const category = categories?.find((c) => c.id === categoryId);
  const { t } = useI18n();

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [result, setResult] = useState({ items: [], totalCount: 0, hasNextPage: false });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    getProducts({ categoryId, pageNumber, pageSize: PAGE_SIZE, search: appliedSearch })
      .then((page) => {
        if (ignore) return;
        // page 1 replaces the list, later pages are appended ("show more")
        setResult((previous) => ({
          items: pageNumber === 1 ? page.items : [...previous.items, ...page.items],
          totalCount: page.totalCount,
          hasNextPage: page.hasNextPage,
        }));
      })
      .catch((err) => {
        if (!ignore) setError(err);
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [categoryId, pageNumber, appliedSearch]);

  // Start a new search from page 1. Same text as before → nothing to do (no extra request).
  function applySearch(value) {
    if (value === appliedSearch) return;
    setIsLoading(true);
    setError(null);
    setPageNumber(1);
    setAppliedSearch(value); // FiltersRequest.SearchValue on the backend
  }

  // Live search: half a second after the user stops typing, apply what's in the box.
  // Clearing the box brings back all the category's products.
  // (React's "adjust state while rendering" pattern: compare with the last value we saw.)
  const debouncedSearch = useDebouncedValue(search.trim());
  const [lastDebounced, setLastDebounced] = useState(debouncedSearch);
  if (debouncedSearch !== lastDebounced) {
    setLastDebounced(debouncedSearch);
    applySearch(debouncedSearch);
  }

  // Enter still searches immediately, without waiting for the half second
  function handleSearch(event) {
    event.preventDefault();
    applySearch(search.trim());
  }

  function loadMore() {
    setIsLoading(true);
    setPageNumber((n) => n + 1);
  }

  return (
    <div className="container page">
      <header className="page-head is-centered">
        <h1>{category?.name ?? t("category.fallbackTitle")}</h1>
        {category?.description && <p>{category.description}</p>}
      </header>

      <form className="inline-search" role="search" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder={t("category.searchPlaceholder")}
          aria-label={t("category.searchAria")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-outline">
          {t("category.search")}
        </button>
      </form>

      {error && <ErrorMessage error={error} />}

      {!error && !isLoading && result.items.length === 0 && (
        <p className="state">{appliedSearch ? t("category.noResults", { q: appliedSearch }) : t("category.empty")}</p>
      )}

      <ProductGrid products={result.items} />

      {isLoading && <Loading />}

      {!isLoading && result.hasNextPage && (
        <div className="center-row">
          <button type="button" className="btn btn-outline" onClick={loadMore}>
            {t("category.loadMore", { shown: formatNumber(result.items.length), total: formatNumber(result.totalCount) })}
          </button>
        </div>
      )}
    </div>
  );
}
