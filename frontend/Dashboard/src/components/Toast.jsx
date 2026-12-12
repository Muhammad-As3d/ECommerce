// Small message at the bottom of the screen after an action: "اتحفظ ✓" or an error.
// Any page calls:  const toast = useToast();  toast.success("اتحفظ");  toast.error(err.message);
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import Icon from "./Icon";

const ToastContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [notice, setNotice] = useState(null);
  const timer = useRef(null);

  const show = useCallback((kind, text) => {
    clearTimeout(timer.current);
    setNotice({ kind, text, id: Date.now() });
    timer.current = setTimeout(() => setNotice(null), kind === "error" ? 6000 : 3500);
  }, []);

  const value = useMemo(
    () => ({
      success: (text) => show("success", text),
      error: (text) => show("error", text),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {notice && (
        <div key={notice.id} className={`toast toast-${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
          <Icon name={notice.kind === "error" ? "alert" : "check"} size={18} />
          {notice.text}
        </div>
      )}
    </ToastContext.Provider>
  );
}
