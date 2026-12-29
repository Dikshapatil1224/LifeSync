import { useCallback, useEffect, useState } from 'react';
import { Download, ExternalLink, FileWarning } from 'lucide-react';
import { Badge, Button, EmptyState, ErrorState, Modal, Skeleton } from '../common';
import { extractApiError } from '../../services/apiClient';
import { fetchDocumentBlob } from '../../services/documentService';
import {
  formatFileSize,
  getFileKindLabel,
  isImageDocument,
  isPdfDocument,
  isPreviewableDocument,
} from '../../utils/fileUtils';

/**
 * Authenticated PDF & image preview modal using temporary Blob URLs
 * revoked cleanly on close or document change.
 */
export function DocumentPreviewModal({
  document: doc,
  onClose,
  onDownload,
  downloading = false,
}) {
  const [blobUrl, setBlobUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  const previewable = isPreviewableDocument(doc);
  const isImage = isImageDocument(doc);
  const isPdf = isPdfDocument(doc);

  const handleClose = useCallback(() => {
    setBlobUrl('');
    setError('');
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!doc || !previewable) return undefined;

    let active = true;
    let objectUrl = '';

    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      setBlobUrl('');
    });

    fetchDocumentBlob(doc.id, doc.contentType, doc.originalFilename)
      .then((blob) => {
        if (!active) return;
        objectUrl = window.URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'Unable to load authenticated document preview.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) {
        window.URL.revokeObjectURL(objectUrl);
      }
    };
  }, [doc, previewable, reloadNonce]);

  if (!doc) return null;

  const kind = getFileKindLabel(doc.contentType, doc.originalFilename);

  return (
    <Modal
      isOpen={Boolean(doc)}
      onClose={handleClose}
      title={doc.title || doc.originalFilename}
      subtitle={`${doc.originalFilename} • ${kind} • ${formatFileSize(doc.fileSize)}`}
      size="xl"
      footer={
        <>
          <Badge variant="forest" size="sm">
            JWT Blob Preview
          </Badge>
          <div style={{ flex: 1 }} />
          {blobUrl ? (
            <a href={blobUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" leftIcon={<ExternalLink size={14} />}>
                Open in New Tab
              </Button>
            </a>
          ) : null}
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Download size={14} />}
            loading={downloading}
            onClick={() => onDownload(doc)}
          >
            Download
          </Button>
        </>
      }
    >
      {!previewable ? (
        <EmptyState
          icon={<FileWarning size={24} />}
          title="Inline preview unavailable"
          description="Only PDF, PNG, and JPG files can be previewed inline. You can download the file directly."
          actionLabel="Download File"
          onAction={() => onDownload(doc)}
        />
      ) : loading ? (
        <Skeleton height={360} radius="var(--radius-md)" />
      ) : error ? (
        <ErrorState
          title="Preview failed to load"
          description={error}
          onRetry={() => setReloadNonce((n) => n + 1)}
        />
      ) : (
        <div className="ls-preview-stage">
          {isImage && blobUrl ? (
            <img src={blobUrl} alt={doc.title || doc.originalFilename} />
          ) : isPdf && blobUrl ? (
            <iframe
              src={blobUrl}
              title={`Preview of ${doc.title || doc.originalFilename}`}
            />
          ) : null}
        </div>
      )}
    </Modal>
  );
}
