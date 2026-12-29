import { Download, Eye, Info, Star, Trash2 } from 'lucide-react';
import { Badge, Table } from '../common';
import { getDocumentCategory, isDocumentFavorite } from '../../services/documentMetadataStore';
import { formatRelativeDateTime } from '../../utils/dateUtils';
import { formatFileSize, getFileKindLabel, isPreviewableDocument } from '../../utils/fileUtils';

/**
 * Tabular list view reusing the common Table primitive for dense document browsing.
 */
export function DocumentListView({
  documents,
  metaStore,
  downloadingId,
  onToggleFavorite,
  onPreview,
  onDownload,
  onViewDetail,
  onDelete,
}) {
  const columns = [
    {
      key: 'title',
      header: 'Document',
      render: (doc) => {
        const kind = getFileKindLabel(doc.contentType, doc.originalFilename);
        const favorite = isDocumentFavorite(metaStore, doc.id);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 200 }}>
            <div className={`ls-doc-type-badge ls-doc-type-badge--${kind}`} style={{ width: 36, height: 36, fontSize: '0.6875rem' }}>
              {kind}
            </div>
            <div style={{ minWidth: 0 }}>
              <button
                type="button"
                className="ls-doc-card-title"
                style={{ fontSize: '0.875rem' }}
                onClick={() => onViewDetail(doc)}
              >
                {doc.title || doc.originalFilename}
              </button>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                {doc.originalFilename}
              </div>
            </div>
            {favorite ? (
              <Star size={14} fill="currentColor" style={{ color: '#9e6f24', flexShrink: 0 }} aria-label="Favorited" />
            ) : null}
          </div>
        );
      },
    },
    {
      key: 'category',
      header: 'Category (Local)',
      render: (doc) => (
        <Badge variant="champagne" size="sm">
          {getDocumentCategory(metaStore, doc.id)}
        </Badge>
      ),
    },
    {
      key: 'fileSize',
      header: 'Size',
      render: (doc) => (
        <span className="tabular-nums" style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
          {formatFileSize(doc.fileSize)}
        </span>
      ),
    },
    {
      key: 'uploadedAt',
      header: 'Uploaded',
      render: (doc) => (
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
          {formatRelativeDateTime(doc.uploadedAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (doc) => {
        const canPreview = isPreviewableDocument(doc);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="ls-icon-btn"
              onClick={() => onToggleFavorite(doc.id)}
              aria-label={`Toggle favorite for ${doc.title}`}
              title="Toggle favorite (local)"
            >
              <Star
                size={14}
                fill={isDocumentFavorite(metaStore, doc.id) ? 'currentColor' : 'none'}
                style={isDocumentFavorite(metaStore, doc.id) ? { color: '#9e6f24' } : undefined}
              />
            </button>
            {canPreview ? (
              <button
                type="button"
                className="ls-icon-btn"
                onClick={() => onPreview(doc)}
                aria-label={`Preview ${doc.title}`}
                title="Preview"
              >
                <Eye size={14} />
              </button>
            ) : null}
            <button
              type="button"
              className="ls-icon-btn"
              disabled={downloadingId === doc.id}
              onClick={() => onDownload(doc)}
              aria-label={`Download ${doc.title}`}
              title="Download"
            >
              <Download size={14} />
            </button>
            <button
              type="button"
              className="ls-icon-btn"
              onClick={() => onViewDetail(doc)}
              aria-label={`Details for ${doc.title}`}
              title="Details"
            >
              <Info size={14} />
            </button>
            <button
              type="button"
              className="ls-icon-btn ls-icon-btn--danger"
              onClick={() => onDelete(doc)}
              aria-label={`Delete ${doc.title}`}
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        );
      },
    },
  ];

  return <Table columns={columns} data={documents} />;
}
