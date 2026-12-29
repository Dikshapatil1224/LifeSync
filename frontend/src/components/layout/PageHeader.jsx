import { DemoBadge } from '../common';

/**
 * Consistent page-level heading block with optional prototype badge and right action slot.
 */
export function PageHeader({
  title,
  subtitle = '',
  isPrototype = false,
  prototypeLabel = 'Frontend Prototype',
  actions = null,
}) {
  return (
    <div className="ls-page-header">
      <div className="ls-page-header-main">
        <div className="ls-page-title-row">
          <h1 className="ls-page-title">{title}</h1>
          {isPrototype ? <DemoBadge label={prototypeLabel} /> : null}
        </div>
        {subtitle ? <p className="ls-page-subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="ls-page-actions">{actions}</div> : null}
    </div>
  );
}
