import { ArrowRight, History, Star, StickyNote, Tag } from 'lucide-react';
import { Badge, DemoBadge } from '../common';
import { MAX_HISTORY_ENTRIES } from '../../services/documentMetadataStore';
import { formatRelativeDateTime } from '../../utils/dateUtils';

function truncatePreview(text, maxLen = 110) {
  if (!text) return '(empty)';
  const singleLine = text.replace(/\n+/g, ' ↵ ').trim();
  if (singleLine.length <= maxLen) return singleLine;
  return `${singleLine.slice(0, maxLen)}…`;
}

function formatHistoryValue(field, value) {
  if (field === 'favorite') {
    return value ? 'Favorited' : 'Not favorited';
  }
  if (field === 'category') {
    return value || 'Other';
  }
  return truncatePreview(value);
}

function FieldIcon({ field }) {
  if (field === 'favorite') return <Star size={13} />;
  if (field === 'note') return <StickyNote size={13} />;
  return <Tag size={13} />;
}

function formatExactTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Displays user-scoped, document-specific browser-local edit history with
 * previous/new values, timestamps, and visual distinction for undone entries.
 */
export function DocumentEditHistory({ history }) {
  const entries = history?.entries || [];
  const cursor = typeof history?.cursor === 'number' ? history.cursor : -1;

  // Render newest first while preserving original index to detect undone entries
  const indexedEntries = entries
    .map((entry, originalIndex) => ({ entry, originalIndex }))
    .reverse();

  return (
    <div className="ls-doc-history-wrap">
      <div className="ls-doc-notes-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <History size={16} style={{ color: 'var(--color-forest)' }} />
          <strong style={{ fontSize: '0.875rem', color: 'var(--color-forest-deep)' }}>
            Edit History
          </strong>
          <Badge variant="neutral" size="sm">
            <span className="tabular-nums">
              {entries.length}/{MAX_HISTORY_ENTRIES}
            </span>
          </Badge>
        </div>
        <DemoBadge label="Browser-Local History" />
      </div>

      <p className="ls-doc-local-disclaimer">
        Tracks local changes to category, favorites, and personal notes for this document only (up to {MAX_HISTORY_ENTRIES} actions). Does not sync across devices.
      </p>

      {indexedEntries.length === 0 ? (
        <div className="ls-doc-note-empty">
          <p>
            No edits recorded yet. Changes to this document&rsquo;s category, favorite status, or personal notes will appear here.
          </p>
        </div>
      ) : (
        <ol className="ls-history-list" aria-label="Document metadata edit history">
          {indexedEntries.map(({ entry, originalIndex }) => {
            const isUndone = originalIndex > cursor;
            const prevDisplay = formatHistoryValue(entry.field, entry.previousValue);
            const nextDisplay = formatHistoryValue(entry.field, entry.newValue);

            return (
              <li
                key={entry.id}
                className={`ls-history-item ${isUndone ? 'ls-history-item--undone' : ''}`.trim()}
              >
                <div className="ls-history-icon" aria-hidden="true">
                  <FieldIcon field={entry.field} />
                </div>

                <div className="ls-history-content">
                  <div className="ls-history-top">
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                      <strong>{entry.actionLabel}</strong>
                      {isUndone ? (
                        <Badge variant="warning" size="sm">
                          Undone
                        </Badge>
                      ) : null}
                    </div>
                    <time
                      dateTime={entry.timestamp}
                      title={formatExactTimestamp(entry.timestamp)}
                      className="ls-history-time"
                    >
                      {formatExactTimestamp(entry.timestamp)} ({formatRelativeDateTime(entry.timestamp)})
                    </time>
                  </div>

                  <div className="ls-history-diff">
                    <span className="ls-history-val ls-history-val--prev" title={String(entry.previousValue ?? '')}>
                      {prevDisplay}
                    </span>
                    <ArrowRight size={12} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} aria-hidden="true" />
                    <span className="ls-history-val ls-history-val--next" title={String(entry.newValue ?? '')}>
                      {nextDisplay}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
