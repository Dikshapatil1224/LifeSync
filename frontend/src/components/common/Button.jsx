import { Loader2 } from 'lucide-react';

/**
 * Reusable action button supporting semantic variants, sizes, icons, and loading state.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  className = '',
  ...props
}) {
  const classes = [
    'ls-btn',
    `ls-btn--${variant}`,
    `ls-btn--${size}`,
    fullWidth ? 'ls-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={16} className="ls-spin" aria-hidden="true" /> : leftIcon}
      {children ? <span>{children}</span> : null}
      {!loading ? rightIcon : null}
    </button>
  );
}
