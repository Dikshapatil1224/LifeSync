import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button, DemoBadge, Input, Modal, ProgressBar, Select, Textarea } from '../common';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../services/apiClient';
import { setDocumentCategory } from '../../services/documentMetadataStore';
import { uploadDocument } from '../../services/documentService';
import {
  DEFAULT_DOCUMENT_CATEGORY,
  DOCUMENT_CATEGORIES,
  validateUploadFile,
} from '../../utils/fileUtils';
import { DocumentDropzone } from './DocumentDropzone';

function DocumentUploadBody({ initialFile, initialCategory, onUploaded, onClose, setUploading }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [file, setFile] = useState(initialFile || null);
  const [title, setTitle] = useState(() =>
    initialFile ? initialFile.name.replace(/\.[^.]+$/, '') : ''
  );
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(initialCategory || DEFAULT_DOCUMENT_CATEGORY);
  const [progress, setProgress] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(() =>
    initialFile ? validateUploadFile(initialFile) : ''
  );

  const handleFileSelected = (selected) => {
    setFile(selected);
    const validationError = validateUploadFile(selected);
    setError(validationError);
    if (!validationError && !title.trim()) {
      setTitle(selected.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateUploadFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setProgress(0);
    setIsSending(true);
    setUploading(true);

    try {
      const uploaded = await uploadDocument({
        file,
        title,
        description,
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      const updatedMeta = setDocumentCategory(user?.id, uploaded.id, category, {
        recordHistory: false,
      });

      showToast({
        title: 'Document uploaded',
        message: `"${uploaded.title}" saved to your Document Center.`,
        variant: 'success',
      });
      onUploaded?.(uploaded, updatedMeta);
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Unable to upload document. Please check file type and size.'));
    } finally {
      setIsSending(false);
      setUploading(false);
    }
  };

  return (
    <form
      id="lifesync-doc-upload-form"
      onSubmit={handleSubmit}
      noValidate
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      <DocumentDropzone
        selectedFile={file}
        onFileSelected={handleFileSelected}
        disabled={isSending}
      />

      {error ? (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '11px 13px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-danger-soft)',
            color: '#a33e36',
            fontSize: '0.84375rem',
            fontWeight: 500,
          }}
        >
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      ) : null}

      <Input
        label="Document Title"
        placeholder="Defaults to original filename if left blank"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={isSending}
      />

      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Category</span>
          <DemoBadge label="Saved Locally" />
        </div>
        <Select
          aria-label="Document category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          disabled={isSending}
          options={DOCUMENT_CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
          hint="Categories are stored locally in your browser; file & title are stored on the server."
        />
      </div>

      <Textarea
        label="Notes / Description"
        placeholder="Optional context (e.g., Semester 6 official marksheet)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={isSending}
      />

      {isSending ? <ProgressBar value={progress} label="Uploading to LifeSync..." /> : null}
    </form>
  );
}

/**
 * Drag-and-drop document upload modal backed by POST /api/documents with local category assignment.
 */
export function DocumentUploadModal({
  isOpen,
  onClose,
  onUploaded,
  initialFile = null,
  initialCategory = DEFAULT_DOCUMENT_CATEGORY,
}) {
  const [uploading, setUploading] = useState(false);

  const handleClose = () => {
    if (!uploading) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Upload Document"
      subtitle="Authenticated upload validated for PDF, PNG, and JPG files."
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={uploading}>
            Cancel
          </Button>
          <Button type="submit" form="lifesync-doc-upload-form" variant="primary" loading={uploading}>
            {uploading ? 'Uploading...' : 'Upload Document'}
          </Button>
        </>
      }
    >
      {isOpen ? (
        <DocumentUploadBody
          key={`${initialFile?.name || 'none'}-${initialFile?.size || 0}-${initialCategory}`}
          initialFile={initialFile}
          initialCategory={initialCategory}
          onUploaded={onUploaded}
          onClose={onClose}
          setUploading={setUploading}
        />
      ) : null}
    </Modal>
  );
}
