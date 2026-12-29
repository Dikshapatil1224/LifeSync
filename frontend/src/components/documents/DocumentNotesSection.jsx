import { useState } from 'react';
import { Edit3, Save, StickyNote, Trash2, X } from 'lucide-react';
import { Button, DemoBadge, Textarea } from '../common';
import { MAX_NOTE_LENGTH } from '../../services/documentMetadataStore';

function normalizeDraft(text) {
  const normalized = String(text ?? '').replace(/\r\n/g, '\n');
  return normalized.trim() === '' ? '' : normalized;
}

/**
 * Editable multiline personal notes panel backed by user-scoped browser-local metadata.
 * Supports Add, Edit, Clear, Save, and Cancel without creating duplicate history entries.
 */
export function DocumentNotesSection({
  note = '',
  onSaveNote,
  onClearNote,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(note);

  const normalizedSaved = normalizeDraft(note);
  const normalizedDraft = normalizeDraft(draft);
  const hasChanges = normalizedDraft !== normalizedSaved;

  const startEditing = () => {
    setDraft(note);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(note);
    setIsEditing(false);
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!hasChanges) {
      setIsEditing(false);
      return;
    }
    onSaveNote(draft);
    setIsEditing(false);
  };

  return (
    <div className="ls-doc-notes-card">
      <div className="ls-doc-notes-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StickyNote size={16} style={{ color: 'var(--color-forest)' }} />
          <strong style={{ fontSize: '0.875rem', color: 'var(--color-forest-deep)' }}>
            Personal Notes
          </strong>
        </div>
        <DemoBadge label="Browser-Local Metadata" />
      </div>

      <p className="ls-doc-local-disclaimer">
        Stored locally in this browser for your account only. Notes and history do not synchronize across devices and do not modify the uploaded file.
      </p>

      {isEditing ? (
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Textarea
            aria-label="Personal note for this document"
            placeholder="Write reminders, reference numbers, portal notes, or checklist details..."
            value={draft}
            maxLength={MAX_NOTE_LENGTH}
            rows={5}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            hint={`${draft.length}/${MAX_NOTE_LENGTH} characters • Supports multiline text`}
          />

          <div className="ls-doc-notes-actions">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<X size={14} />}
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              leftIcon={<Save size={14} />}
              disabled={!hasChanges}
            >
              Save Note
            </Button>
          </div>
        </form>
      ) : note ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="ls-doc-note-display">{note}</div>
          <div className="ls-doc-notes-actions">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<Trash2 size={14} />}
              onClick={onClearNote}
              style={{ color: 'var(--color-danger)' }}
            >
              Clear Note
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Edit3 size={14} />}
              onClick={startEditing}
            >
              Edit Note
            </Button>
          </div>
        </div>
      ) : (
        <div className="ls-doc-note-empty">
          <p>No personal notes added for this document yet.</p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Edit3 size={14} />}
            onClick={startEditing}
          >
            Add Note
          </Button>
        </div>
      )}
    </div>
  );
}
