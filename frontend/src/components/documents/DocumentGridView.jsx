import { Download, Eye, Info, Star, Trash2 } from 'lucide-react';
import { Badge, Button } from '../common';
import { getDocumentCategory, isDocumentFavorite } from '../../services/documentMetadataStore';
import { formatRelativeDateTime } from '../../utils/dateUtils';
import { formatFileSize, getFileKindLabel, isPreviewableDocument } from '../../utils/fileUtils';

/**
 * Card grid view for uploaded documents with file-type indicators, local category tags,
 * favorite pin toggle, preview, download, detail, and delete actions.
 */
export function DocumentGridView({
  documents,
  metaStore,
  downloadingId,
  onToggleFavorite,
  onPreview,
  onDownload,
  onViewDetail,
  onDelete,
}) {
  return (
    <div className="ls-doc-grid" role="list" aria-label="Documents grid">
      {documents.map((doc) => {
        const kind = getFileKindLabel(doc.contentType, doc.originalFilename);
        const category = getDocumentCategory(metaStore, doc.id);
        const favorite = isDocumentFavorite(metaStore, doc.id);
        const canPreview = isPreviewableDocument(doc);

        return (
          <article className="ls-doc-card" key={doc.id} role="listitem">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="ls-doc-card-top">
                <div className={`ls-doc-type-badge ls-doc-type-badge--${kind}`}>
                  {kind}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Badge variant="champagne" size="sm">
                    {category}
                  </Badge>
                  <button
                    type="button"
                    className={`ls-fav-btn ${favorite ? 'ls-fav-btn--active' : ''}`.trim()}
                    onClick={() => onToggleFavorite(doc.id)}
                    aria-label={favorite ? `Remove ${doc.title} from favorites` : `Favorite ${doc.title}`}
                    title={favorite ? 'Remove favorite' : 'Pin as favorite (local)'}
                  >
                    <Star size={14} fill={favorite ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  className="ls-doc-card-title"
                  onClick={() => onViewDetail(doc)}
                >
                  {doc.title || doc.originalFilename}
                </button>
                <div
                  style={{
                    marginTop: 3,
                    fontSize: '0.75rem',
                    color: 'var(--color-text-secondary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {doc.originalFilename}
                </div>
                {doc.description ? (
                  <p
                    style={{
                      marginTop: 6,
                      fontSize: '0.8rem',
                      color: 'var(--color-text-secondary)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {doc.description}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: 'var(--color-text-secondary)',
                  marginBottom: 10,
                }}
              >
                <span className="tabular-nums">{formatFileSize(doc.fileSize)}</span>
                <span>{formatRelativeDateTime(doc.uploadedAt)}</span>
              </div>

              <div className="ls-doc-card-actions">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {canPreview ? (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Eye size={14} />}
                      onClick={() => onPreview(doc)}
                    >
                      Preview
                    </Button>
                  ) : null}
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Download size={14} />}
                    loading={downloadingId === doc.id}
                    onClick={() => onDownload(doc)}
                  >
                    Save
                  </Button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <button
                    type="button"
                    className="ls-icon-btn"
                    onClick={() => onViewDetail(doc)}
                    aria-label={`Details for ${doc.title}`}
                    title="Document details"
                  >
                    <Info size={14} />
                  </button>
                  <button
                    type="button"
                    className="ls-icon-btn ls-icon-btn--danger"
                    onClick={() => onDelete(doc)}
                    aria-label={`Delete ${doc.title}`}
                    title="Delete document"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
