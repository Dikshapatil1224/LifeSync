export const ALLOWED_DOCUMENT_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg'];
export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024;

export const DOCUMENT_CATEGORIES = [
  'Academic',
  'Identity',
  'Career',
  'Financial',
  'Scholarships',
  'Other',
];

export const DEFAULT_DOCUMENT_CATEGORY = 'Other';

export function formatFileSize(bytes = 0) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function getFileKindLabel(contentType = '', filename = '') {
  const lower = `${contentType} ${filename}`.toLowerCase();
  if (lower.includes('pdf')) return 'PDF';
  if (lower.includes('png')) return 'PNG';
  if (lower.includes('jpg') || lower.includes('jpeg')) return 'JPG';
  return 'FILE';
}

export function inferMimeType(filename = '') {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  return 'application/octet-stream';
}

export function isPreviewableDocument(doc) {
  if (!doc) return false;
  const kind = getFileKindLabel(doc.contentType, doc.originalFilename);
  return kind === 'PDF' || kind === 'PNG' || kind === 'JPG';
}

export function isImageDocument(doc) {
  const kind = getFileKindLabel(doc?.contentType, doc?.originalFilename);
  return kind === 'PNG' || kind === 'JPG';
}

export function isPdfDocument(doc) {
  return getFileKindLabel(doc?.contentType, doc?.originalFilename) === 'PDF';
}

/**
 * Validates file extension and size against DocumentService constraints before upload.
 */
export function validateUploadFile(file) {
  if (!file) return 'Please select a file to upload.';
  if (file.size <= 0) return 'Selected file is empty.';
  const dotIdx = file.name.lastIndexOf('.');
  if (dotIdx <= 0) {
    return 'File must have a valid .pdf, .png, or .jpg extension.';
  }
  const ext = file.name.slice(dotIdx + 1).toLowerCase();
  if (!ALLOWED_DOCUMENT_EXTENSIONS.includes(ext)) {
    return 'Only PDF, PNG, and JPG files are allowed.';
  }
  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return 'File exceeds the 10 MB maximum file size.';
  }
  return '';
}

export function summarizeDocuments(documents = []) {
  return documents.reduce(
    (acc, doc) => {
      acc.total += 1;
      acc.totalBytes += Number(doc.fileSize || 0);
      const kind = getFileKindLabel(doc.contentType, doc.originalFilename);
      if (kind === 'PDF') acc.pdfCount += 1;
      else if (kind === 'PNG' || kind === 'JPG') acc.imageCount += 1;
      return acc;
    },
    { total: 0, totalBytes: 0, pdfCount: 0, imageCount: 0 }
  );
}

/**
 * Filters and sorts documents using live backend fields plus optional browser-local metadata.
 */
export function filterAndSortDocuments(
  documents = [],
  metaStore = { categories: {}, favorites: {} },
  {
    search = '',
    category = 'ALL',
    fileType = 'ALL',
    favoritesOnly = false,
    sortBy = 'newest',
  } = {}
) {
  const q = search.trim().toLowerCase();

  const filtered = documents.filter((doc) => {
    const docCategory = metaStore?.categories?.[String(doc.id)] || DEFAULT_DOCUMENT_CATEGORY;
    const isFav = Boolean(metaStore?.favorites?.[String(doc.id)]);

    if (q) {
      const hay = `${doc.title || ''} ${doc.description || ''} ${doc.originalFilename || ''} ${docCategory}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (category !== 'ALL' && docCategory !== category) {
      return false;
    }

    if (fileType !== 'ALL') {
      const kind = getFileKindLabel(doc.contentType, doc.originalFilename);
      if (fileType === 'PDF' && kind !== 'PDF') return false;
      if (fileType === 'IMAGE' && kind !== 'PNG' && kind !== 'JPG') return false;
    }

    if (favoritesOnly && !isFav) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'oldest') {
      return new Date(a.uploadedAt || 0).getTime() - new Date(b.uploadedAt || 0).getTime();
    }
    if (sortBy === 'nameAsc') {
      return (a.title || a.originalFilename || '').localeCompare(
        b.title || b.originalFilename || ''
      );
    }
    if (sortBy === 'sizeDesc') {
      return Number(b.fileSize || 0) - Number(a.fileSize || 0);
    }
    // newest
    return new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime();
  });

  return sorted;
}
