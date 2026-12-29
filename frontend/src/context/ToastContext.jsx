import { useCallback, useMemo, useState } from 'react';
import { ToastContext } from './toastContextInstance';

let nextToastId = 1;

/**
 * Provides a global toast notification queue for success, error, warning, and info messages.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message, variant = 'info', duration = 4200 }) => {
      const id = nextToastId++;
      setToasts((prev) => [...prev, { id, title, message, variant }]);

      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({ toasts, showToast, dismissToast }),
    [toasts, showToast, dismissToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}
