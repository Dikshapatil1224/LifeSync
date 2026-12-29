import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Reusable popover dropdown menu with outside-click and Escape-key dismissal.
 */
export function Dropdown({
  trigger,
  items = [],
  align = 'right',
  header = null,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className={`ls-dropdown ${className}`.trim()} ref={rootRef}>
      <div onClick={() => setOpen((prev) => !prev)}>{trigger}</div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className={`ls-dropdown-menu ls-dropdown-menu--${align}`}
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            role="menu"
          >
            {header ? <div style={{ padding: '6px 10px 8px' }}>{header}</div> : null}
            {items.map((item, idx) =>
              item.divider ? (
                <div key={`div-${idx}`} className="ls-dropdown-divider" />
              ) : (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  className={`ls-dropdown-item ${item.danger ? 'ls-dropdown-item--danger' : ''}`.trim()}
                  onClick={() => {
                    setOpen(false);
                    item.onClick?.();
                  }}
                >
                  {item.icon}
                  <span style={{ flex: 1 }}>{item.label}</span>
                </button>
              )
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
