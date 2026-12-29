import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const ICON_BY_VARIANT = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: TriangleAlert,
  info: Info,
};

/**
 * Renders active toast notifications anchored to the bottom-right viewport.
 */
export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="ls-toast-viewport" aria-live="polite" aria-atomic="true">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = ICON_BY_VARIANT[toast.variant] || Info;
          return (
            <motion.div
              key={toast.id}
              className={`ls-toast ls-toast--${toast.variant}`}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              role="status"
            >
              <div className="ls-toast-icon" aria-hidden="true">
                <Icon size={17} />
              </div>
              <div className="ls-toast-content">
                {toast.title ? <div className="ls-toast-title">{toast.title}</div> : null}
                {toast.message ? <div className="ls-toast-message">{toast.message}</div> : null}
              </div>
              <button
                type="button"
                className="ls-toast-close"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
