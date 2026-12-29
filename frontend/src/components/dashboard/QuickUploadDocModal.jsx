import { DocumentUploadModal } from '../documents/DocumentUploadModal';

/**
 * Dashboard document upload wrapper reusing the shared DocumentUploadModal component.
 */
export function QuickUploadDocModal({ isOpen, onClose, onUploaded }) {
  return (
    <DocumentUploadModal
      isOpen={isOpen}
      onClose={onClose}
      onUploaded={onUploaded}
    />
  );
}
