/**
 * Flexible surface container supporting default, elevated, tinted, outline, and forest variants.
 */
export function Card({
  children,
  variant = 'default',
  padding = 'md',
  interactive = false,
  className = '',
  as: Component = 'div',
  ...props
}) {
  const classes = [
    'ls-card',
    variant !== 'default' ? `ls-card--${variant}` : '',
    `ls-card--pad-${padding}`,
    interactive ? 'ls-card--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}

/**
 * Standard header slot for a Card with title, optional subtitle, and right-aligned action.
 */
export function CardHeader({ title, subtitle, action = null, className = '' }) {
  return (
    <div className={`ls-card-header ${className}`.trim()}>
      <div>
        {title ? <h3 className="ls-card-title">{title}</h3> : null}
        {subtitle ? <p className="ls-card-subtitle">{subtitle}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

/**
 * Standard footer slot for a Card.
 */
export function CardFooter({ children, className = '' }) {
  return <div className={`ls-card-footer ${className}`.trim()}>{children}</div>;
}
