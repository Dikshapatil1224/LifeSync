import { apiClient } from './apiClient';
import { inferMimeType } from '../utils/fileUtils';

/**
 * Fetches all documents for the authenticated user via GET /api/documents.
 */
export async function getDocuments() {
  const response = await apiClient.get('/api/documents');
  return response.data;
}

/**
 * Uploads a document (PDF, PNG, JPG) via POST /api/documents.
 */
export async function uploadDocument({ file, title = '', description = '', onUploadProgress }) {
  const formData = new FormData();
  formData.append('file', file);
  if (title.trim()) formData.append('title', title.trim());
  if (description.trim()) formData.append('description', description.trim());

  const response = await apiClient.post('/api/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return response.data;
}

/**
 * Fetches a document binary with JWT authentication as a typed Blob for safe preview or download.
 */
export async function fetchDocumentBlob(documentId, expectedContentType = '', filename = '') {
  const response = await apiClient.get(`/api/documents/${documentId}/download`, {
    responseType: 'blob',
  });
  const mimeType = expectedContentType || response.data?.type || inferMimeType(filename);
  if (mimeType && response.data && response.data.type !== mimeType) {
    return new Blob([response.data], { type: mimeType });
  }
  return response.data;
}

/**
 * Downloads a document binary via GET /api/documents/{documentId}/download and triggers browser save.
 */
export async function downloadDocument(documentId, filename = 'document') {
  const blob = await fetchDocumentBlob(documentId, '', filename);
  const blobUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
}

/**
 * Deletes a document via DELETE /api/documents/{documentId}.
 */
export async function deleteDocument(documentId) {
  await apiClient.delete(`/api/documents/${documentId}`);
}
