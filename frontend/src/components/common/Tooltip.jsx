import { useRef, useState } from 'react';

/**
 * Lightweight fixed-position tooltip so bubbles escape overflow-hidden containers (e.g. collapsed sidebar).
 */
export function Tooltip({ content, children, disabled = false, placement = 'right' }) {
  const [coords, setCoords] = useState(null);
  const triggerRef = useRef(null);

  if (disabled || !content) {
    return children;
  }

  const show = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    if (placement === 'right') {
      setCoords({ top: rect.top + rect.height / 2, left: rect.right + 10, placement: 'right' });
    } else {
      setCoords({ top: rect.top - 8, left: rect.left + rect.width / 2, placement: 'top' });
    }
  };

  const hide = () => setCoords(null);

  return (
    <span
      ref={triggerRef}
      className="ls-tooltip-wrap"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      style={{ width: '100%' }}
    >
      {children}
      {coords ? (
        <span
          role="tooltip"
          className="ls-tooltip-bubble"
          style={
            coords.placement === 'right'
              ? { top: coords.top, left: coords.left, transform: 'translateY(-50%)' }
              : { top: coords.top, left: coords.left, transform: 'translate(-50%, -100%)' }
          }
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}
