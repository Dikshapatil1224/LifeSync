import { useState } from 'react';
import {
  Calendar,
  Download,
  Eye,
  FileText,
  HardDrive,
  History,
  Redo2,
  Shield,
  Star,
  StickyNote,
  Trash2,
  Undo2,
} from 'lucide-react';
import { Badge, Button, DemoBadge, Modal, Select, Tabs } from '../common';
import {
  DOCUMENT_CATEGORIES,
  formatFileSize,
  getFileKindLabel,
  isPreviewableDocument,
} from '../../utils/fileUtils';
import { DocumentEditHistory } from './DocumentEditHistory';
import { DocumentNotesSection } from './DocumentNotesSection';

function DocumentDetailBody({
  doc,
  category,
  isFavorite,
  note,
  history,
  onCategoryChange,
  onToggleFavorite,
  onSaveNote,
  onClearNote,
  onUndo,
  onRedo,
}) {
  const [activeTab, setActiveTab] = useState('details');
  const [noteResetKey, setNoteResetKey] = useState(0);

  const kind = getFileKindLabel(doc.contentType, doc.originalFilename);
  const entries = history?.entries || [];
  const cursor = typeof history?.cursor === 'number' ? history.cursor : -1;
  const canUndo = cursor >= 0;
  const canRedo = cursor < entries.length - 1;
  const nextUndoLabel = canUndo ? entries[cursor]?.actionLabel : '';
  const nextRedoLabel = canRedo ? entries[cursor + 1]?.actionLabel : '';

  const tabs = [
    { id: 'details', label: 'Details', icon: <FileText size={14} /> },
    { id: 'notes', label: 'Notes', icon: <StickyNote size={14} />, count: note ? 1 : 0 },
    { id: 'history', label: 'History', icon: <History size={14} />, count: entries.length },
  ];

  const handleUndoClick = () => {
    const undoneEntry = onUndo(doc.id);
    if (undoneEntry?.field === 'note') {
      setNoteResetKey((prev) => prev + 1);
    }
  };

  const handleRedoClick = () => {
    const redoneEntry = onRedo(doc.id);
    if (redoneEntry?.field === 'note') {
      setNoteResetKey((prev) => prev + 1);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Badges + Favorite Action */}
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <Badge variant="forest" size="md">
          {kind}
        </Badge>
        <Badge variant="champagne" size="md">
          {category}
        </Badge>
        <Badge variant="success" size="md" icon={<Shield size={12} />}>
          Account-scoped access (JWT)
        </Badge>
        <Button
          variant={isFavorite ? 'champagne' : 'outline'}
          size="sm"
          leftIcon={<Star size={14} fill={isFavorite ? 'currentColor' : 'none'} />}
          onClick={() => onToggleFavorite(doc.id)}
        >
          {isFavorite ? 'Favorited' : 'Add Favorite'}
        </Button>
      </div>

      {/* Persistent Undo / Redo Local Metadata Controls */}
      <div className="ls-doc-undo-bar" aria-label="Local metadata undo and redo controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <DemoBadge label="Local Metadata Controls" />
          <span className="ls-doc-undo-hint">
            Category, favorites &amp; notes only
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Undo2 size={14} />}
            disabled={!canUndo}
            title={canUndo ? `Undo: ${nextUndoLabel}` : 'Nothing to undo'}
            onClick={handleUndoClick}
          >
            Undo
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Redo2 size={14} />}
            disabled={!canRedo}
            title={canRedo ? `Redo: ${nextRedoLabel}` : 'Nothing to redo'}
            onClick={handleRedoClick}
          >
            Redo
          </Button>
        </div>
      </div>

      {/* Clean Tabbed Sections to Avoid Overcrowding */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'details' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h4 style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: 4 }}>
              Server Description
            </h4>
            <p
              style={{
                fontSize: '0.9rem',
                lineHeight: 1.6,
                color: doc.description ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                whiteSpace: 'pre-wrap',
              }}
            >
              {doc.description || 'No description provided when this document was uploaded.'}
            </p>
          </div>

          <div className="ls-task-detail-meta">
            <div className="ls-task-detail-cell">
              <span>Original Filename</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.84375rem', wordBreak: 'break-all' }}>
                <FileText size={14} style={{ color: 'var(--color-forest)', flexShrink: 0 }} />
                <span>{doc.originalFilename}</span>
              </div>
            </div>

            <div className="ls-task-detail-cell">
              <span>File Type &amp; Size</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.84375rem' }}>
                <HardDrive size={14} style={{ color: 'var(--color-forest)', flexShrink: 0 }} />
                <span>
                  {doc.contentType || kind} • {formatFileSize(doc.fileSize)}
                </span>
              </div>
            </div>

            <div className="ls-task-detail-cell" style={{ gridColumn: '1 / -1' }}>
              <span>Uploaded At</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.84375rem' }}>
                <Calendar size={14} style={{ color: 'var(--color-forest)', flexShrink: 0 }} />
                <span>
                  {doc.uploadedAt
                    ? new Date(doc.uploadedAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-champagne-soft)',
              border: '1px solid rgba(201, 173, 125, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <strong style={{ fontSize: '0.84375rem', color: 'var(--color-forest-deep)' }}>
                Category Organization
              </strong>
              <DemoBadge label="Browser-Local Metadata" />
            </div>
            <Select
              aria-label="Change local document category"
              value={category}
              onChange={(e) => onCategoryChange(doc.id, e.target.value)}
              options={DOCUMENT_CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
              hint="Category, favorites, personal notes, and edit history are stored locally in this browser and do not sync across devices."
            />
          </div>
        </div>
      ) : null}

      {activeTab === 'notes' ? (
        <DocumentNotesSection
          key={`${doc.id}-${noteResetKey}`}
          note={note}
          onSaveNote={(text) => onSaveNote(doc.id, text)}
          onClearNote={() => onClearNote(doc.id)}
        />
      ) : null}

      {activeTab === 'history' ? <DocumentEditHistory history={history} /> : null}
    </div>
  );
}

/**
 * Displays complete server-side document metadata alongside tabbed browser-local
 * Notes, Category/Favorite controls, Undo/Redo, and Edit History.
 */
export function DocumentDetailModal({
  document: doc,
  category,
  isFavorite,
  note = '',
  history = { entries: [], cursor: -1 },
  onClose,
  onCategoryChange,
  onToggleFavorite,
  onSaveNote,
  onClearNote,
  onUndo,
  onRedo,
  onPreview,
  onDownload,
  onDelete,
  downloading = false,
}) {
  if (!doc) return null;

  const canPreview = isPreviewableDocument(doc);

  return (
    <Modal
      isOpen={Boolean(doc)}
      onClose={onClose}
      title={doc.title || doc.originalFilename}
      subtitle={`Document #${doc.id} • ${doc.originalFilename}`}
      size="lg"
      footer={
        <>
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 size={15} />}
            onClick={() => onDelete(doc)}
          >
            Delete
          </Button>
          <div style={{ flex: 1 }} />
          {canPreview ? (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Eye size={15} />}
              onClick={() => onPreview(doc)}
            >
              Preview
            </Button>
          ) : null}
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Download size={15} />}
            loading={downloading}
            onClick={() => onDownload(doc)}
          >
            Download
          </Button>
        </>
      }
    >
      <DocumentDetailBody
        key={doc.id}
        doc={doc}
        category={category}
        isFavorite={isFavorite}
        note={note}
        history={history}
        onCategoryChange={onCategoryChange}
        onToggleFavorite={onToggleFavorite}
        onSaveNote={onSaveNote}
        onClearNote={onClearNote}
        onUndo={onUndo}
        onRedo={onRedo}
      />
    </Modal>
  );
}
