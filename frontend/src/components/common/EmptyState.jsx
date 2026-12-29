import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button';

/**
 * Consistent empty state panel with icon, explanation, and optional primary action.
 */
export function EmptyState({
  icon = <Inbox size={24} />,
  title = 'Nothing here yet',
  description = 'Get started by adding your first item.',
  actionLabel = '',
  onAction = null,
}) {
  return (
    <div className="ls-state-box">
      <div className="ls-state-icon ls-state-icon--empty" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && onAction ? (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

/**
 * Consistent error state panel with retry support.
 */
export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this data right now. Please try again.',
  onRetry = null,
}) {
  return (
    <div className="ls-state-box" role="alert">
      <div className="ls-state-icon ls-state-icon--error" aria-hidden="true">
        <AlertTriangle size={24} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw size={15} />}
          onClick={onRetry}
        >
          Try Again
        </Button>
      ) : null}
    </div>
  );
}
