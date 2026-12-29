import { useRef, useState } from 'react';
import { FileUp, Upload } from 'lucide-react';
import { formatFileSize } from '../../utils/fileUtils';

/**
 * Reusable drag-and-drop and click-to-browse file selector for PDF, PNG, and JPG files.
 */
export function DocumentDropzone({
  selectedFile = null,
  onFileSelected,
  disabled = false,
  compact = false,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!disabled) setDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer?.files?.[0] || null;
    if (dropped) {
      onFileSelected(dropped);
    }
  };

  const handleInputChange = (event) => {
    const picked = event.target.files?.[0] || null;
    if (picked) {
      onFileSelected(picked);
    }
    event.target.value = '';
  };

  const handleKeyDown = (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label="Drop a PDF, PNG, or JPG file here or press Enter to browse"
      className={`ls-dropzone ${dragging ? 'ls-dropzone--active' : ''}`.trim()}
      style={compact ? { padding: '16px 14px' } : undefined}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="ls-dropzone-icon" aria-hidden="true">
        {dragging ? <FileUp size={21} /> : <Upload size={21} />}
      </div>

      <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-forest-deep)' }}>
        {selectedFile
          ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
          : dragging
            ? 'Drop file to attach'
            : 'Drag & drop a file here, or click to browse'}
      </div>

      <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', maxWidth: '46ch' }}>
        Allowed: PDF, PNG, JPG/JPEG • Maximum file size: 10 MB per file
      </p>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        onChange={handleInputChange}
        disabled={disabled}
        className="sr-only"
      />
    </div>
  );
}
