import { createContext, useState, useEffect } from "react";
import { CheckCircle, X } from "lucide-react";
// eslint-disable-next-line react-refresh/only-export-components
export const Notice = createContext(null);
export function ToastProvider({ children }) {
  const [message, set] = useState("");
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => set(""), 4500);
      return () => clearTimeout(timer);
    }
  }, [message]);
  return (
    <Notice.Provider value={set}>
      {children}
      {message && (
        <div className="toast row" role="status">
          <CheckCircle />
          {message}
          <button aria-label="Dismiss" onClick={() => set("")}>
            <X />
          </button>
        </div>
      )}
    </Notice.Provider>
  );
}
