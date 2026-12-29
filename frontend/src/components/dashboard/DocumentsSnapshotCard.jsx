import { AlertCircle, ArrowUpRight, Download, FolderOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Card, CardHeader, EmptyState, SkeletonList } from '../common';
import { formatRelativeDateTime } from '../../utils/dateUtils';
import { formatFileSize, getFileKindLabel } from '../../utils/fileUtils';

/**
 * Displays live document statistics and recent uploaded documents from GET /api/documents.
 */
export function DocumentsSnapshotCard({
  documents,
  errorMessage = '',
  loading,
  downloadingId,
  onRetry,
  onDownload,
  onUploadDoc,
}) {
  const docsUnavailable = Boolean(errorMessage && documents.length === 0);
  const totalBytes = documents.reduce((sum, doc) => sum + (doc.fileSize || 0), 0);
  const pdfCount = documents.filter((d) => getFileKindLabel(d.contentType, d.originalFilename) === 'PDF').length;
  const imageCount = documents.length - pdfCount;

  const recentDocs = [...documents]
    .sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0))
    .slice(0, 4);

  return (
    <Card variant="elevated" padding="lg">
      <CardHeader
        title="Document Center Snapshot"
        subtitle="Real files stored in your LifeSync vault"
        action={
          <Link to="/documents">
            <Button variant="ghost" size="sm" rightIcon={<ArrowUpRight size={14} />}>
              All Documents
            </Button>
          </Link>
        }
      />

      <div className="ls-doc-stat-strip">
        <div className="ls-doc-stat-pill">
          <span>Total Files</span>
          <strong className="tabular-nums">{loading || docsUnavailable ? '—' : documents.length}</strong>
        </div>
        <div className="ls-doc-stat-pill">
          <span>PDF / Images</span>
          <strong className="tabular-nums">{loading || docsUnavailable ? '—' : `${pdfCount} / ${imageCount}`}</strong>
        </div>
        <div className="ls-doc-stat-pill">
          <span>Storage Used</span>
          <strong className="tabular-nums">{loading || docsUnavailable ? '—' : formatFileSize(totalBytes)}</strong>
        </div>
      </div>

      {loading ? (
        <SkeletonList rows={3} />
      ) : docsUnavailable ? (
        <EmptyState
          icon={<AlertCircle size={22} />}
          title="Could not load documents"
          description={errorMessage}
          actionLabel={onRetry ? 'Retry' : undefined}
          onAction={onRetry}
        />
      ) : recentDocs.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={22} />}
          title="No documents uploaded yet"
          description="Upload PDFs or images (up to 10 MB) to organize certificates, notices, and IDs."
          actionLabel="Upload First Document"
          onAction={onUploadDoc}
        />
      ) : (
        <div>
          {recentDocs.map((doc) => {
            const kind = getFileKindLabel(doc.contentType, doc.originalFilename);
            return (
              <div className="ls-doc-row" key={doc.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0, flex: 1 }}>
                  <div className="ls-doc-icon">{kind}</div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.875rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {doc.title || doc.originalFilename}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                      {formatFileSize(doc.fileSize)} • {formatRelativeDateTime(doc.uploadedAt)}
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download size={14} />}
                  loading={downloadingId === doc.id}
                  onClick={() => onDownload(doc)}
                >
                  Save
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
