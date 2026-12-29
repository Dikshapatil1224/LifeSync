import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { Badge, Modal } from '../common';
import { ALL_NAV_ITEMS } from './navigationConfig';

/**
 * Global command/search modal (Cmd/Ctrl + K) for jumping across LifeSync pages and modules.
 */
export function GlobalSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_NAV_ITEMS.slice(0, 8);
    return ALL_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.groupTitle.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = (path) => {
    setQuery('');
    onClose();
    navigate(path);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Search LifeSync"
      subtitle="Jump to modules, documents, tasks, workflows, or settings."
      size="md"
    >
      <div className="ls-search-input-bar" style={{ paddingLeft: 0, paddingRight: 0, paddingTop: 0 }}>
        <Search size={18} style={{ color: 'var(--color-text-secondary)' }} />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pages, workflows, documents, tasks..."
          aria-label="Global search query"
        />
      </div>

      <div className="ls-search-results" style={{ paddingLeft: 0, paddingRight: 0 }}>
        {results.length ? (
          results.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                className="ls-search-result-item"
                onClick={() => handleSelect(item.path)}
              >
                <div className="ls-search-result-left">
                  <div className="ls-search-result-icon">
                    <Icon size={17} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{item.label}</div>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: 'var(--color-text-secondary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.groupTitle} — {item.summary}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <Badge variant={item.mode === 'live' ? 'success' : 'champagne'}>
                    {item.mode === 'live' ? 'Live' : item.mode === 'hybrid' ? 'Hybrid' : 'Demo'}
                  </Badge>
                  <ArrowRight size={15} style={{ color: 'var(--color-text-secondary)' }} />
                </div>
              </button>
            );
          })
        ) : (
          <p style={{ padding: 20, textAlign: 'center', color: 'var(--color-text-secondary)' }}>
            No matching modules found for &ldquo;{query}&rdquo;.
          </p>
        )}
      </div>
    </Modal>
  );
}
