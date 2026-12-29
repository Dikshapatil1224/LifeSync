import { useContext } from 'react';
import { ToastContext } from '../context/toastContextInstance';

/**
 * Hook for triggering and dismissing global toast notifications.
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
