import { useCallback, useEffect, useState } from "react";

// Small helper for "load data when the page opens":
//   const { data, error, isLoading, reload } = useApi(() => getOrders(page), [page]);
// It ignores late responses from an older request (the "ignore" flag) so the screen never
// shows data for the wrong page.
export function useApi(loader, deps) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;

    loader()
      .then((data) => {
        if (!ignore) setState({ data, error: null, isLoading: false });
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, error, isLoading: false });
      });

    return () => {
      ignore = true;
    };
    // the caller decides when to reload by passing deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((data) => setState((s) => ({ ...s, data })), []);

  return { ...state, reload, setData };
}
