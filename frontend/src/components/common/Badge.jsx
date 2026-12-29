import { Sparkles } from 'lucide-react';

/**
 * Semantic status/category pill badge.
 */
export function Badge({
  children,
  variant = 'neutral',
  size = 'sm',
  dot = false,
  icon = null,
  className = '',
}) {
  const classes = ['ls-badge', `ls-badge--${variant}`, `ls-badge--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes}>
      {dot ? <span className="ls-badge-dot" aria-hidden="true" /> : null}
      {icon}
      <span>{children}</span>
    </span>
  );
}

/**
 * Explicit marker distinguishing frontend prototype/demo modules from live API-backed modules.
 */
export function DemoBadge({ label = 'Frontend Prototype', className = '' }) {
  return (
    <span
      className={`ls-demo-badge ${className}`.trim()}
      title="This feature uses local browser state/demo data and is ready for future backend API integration."
    >
      <Sparkles size={12} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
