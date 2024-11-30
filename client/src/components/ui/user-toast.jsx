// components/ui/use-toast.js
import * as React from "react";

const ToastContext = React.createContext({
  toast: () => {},
});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = React.useState([]);

  const toast = React.useCallback(({ title, description, variant = "default" }) => {
    setToasts((prev) => [...prev, { id: Date.now(), title, description, variant }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== Date.now()));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-md p-4 shadow-lg ${
              t.variant === "destructive" ? "bg-red-500" : "bg-white"
            }`}
          >
            <h3 className={`font-medium ${t.variant === "destructive" ? "text-white" : "text-gray-900"}`}>
              {t.title}
            </h3>
            {t.description && (
              <p className={`mt-1 text-sm ${t.variant === "destructive" ? "text-white" : "text-gray-500"}`}>
                {t.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
});

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}