import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './useAuth';
import { useToast } from './useToast';
import { extractApiError } from '../services/apiClient';
import {
  getAllLocalDocumentMeta,
  getDocumentCategory,
  incrementDocumentAccess,
  redoDocumentMetaChange,
  removeLocalDocumentMeta,
  setDocumentCategory,
  setDocumentNote,
  toggleDocumentFavorite,
  undoDocumentMetaChange,
} from '../services/documentMetadataStore';
import {
  deleteDocument,
  downloadDocument,
  getDocuments,
} from '../services/documentService';
import { DOCUMENT_CATEGORIES, summarizeDocuments } from '../utils/fileUtils';

/**
 * Shared stateful hook managing /api/documents operations and browser-local
 * category, favorite, and access-frequency metadata for DocumentsPage and DocumentVaultPage.
 */
export function useDocumentsWorkspace() {
  const { user } = useAuth();
  const userId = user?.id;
  const { showToast } = useToast();

  const [documents, setDocuments] = useState([]);
  const [metaState, setMetaState] = useState(() => ({
    userId,
    store: getAllLocalDocumentMeta(userId),
  }));
  const metaStore = useMemo(
    () => (metaState.userId === userId ? metaState.store : getAllLocalDocumentMeta(userId)),
    [metaState, userId]
  );
  const updateMetaStore = useCallback(
    (nextStore) => setMetaState({ userId, store: { ...nextStore } }),
    [userId]
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [downloadingId, setDownloadingId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [detailDoc, setDetailDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadDocuments = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage('');

    try {
      const list = await getDocuments();
      setDocuments(Array.isArray(list) ? list : []);
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Unable to load documents right now.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getDocuments()
      .then((list) => {
        if (active) {
          setDocuments(Array.isArray(list) ? list : []);
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(extractApiError(error, 'Unable to load documents right now.'));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => summarizeDocuments(documents), [documents]);

  const categoryCounts = useMemo(() => {
    const counts = { ALL: documents.length };
    DOCUMENT_CATEGORIES.forEach((cat) => {
      counts[cat] = 0;
    });
    documents.forEach((doc) => {
      const cat = getDocumentCategory(metaStore, doc.id);
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [documents, metaStore]);

  const handleUploaded = useCallback(
    (uploaded, updatedMeta) => {
      setDocuments((prev) => [uploaded, ...prev]);
      if (updatedMeta) updateMetaStore(updatedMeta);
    },
    [updateMetaStore]
  );

  const handleCategoryChange = useCallback(
    (docId, category) => {
      const next = setDocumentCategory(userId, docId, category);
      updateMetaStore(next);
      showToast({
        title: 'Category updated (local)',
        message: `Document assigned to ${category} in this browser.`,
        variant: 'info',
      });
    },
    [userId, updateMetaStore, showToast]
  );

  const handleToggleFavorite = useCallback(
    (docId) => {
      const next = toggleDocumentFavorite(userId, docId);
      updateMetaStore(next);
    },
    [userId, updateMetaStore]
  );

  const handleSaveNote = useCallback(
    (docId, noteText) => {
      const { store: next, changed, actionLabel } = setDocumentNote(userId, docId, noteText);
      if (changed) {
        updateMetaStore(next);
        showToast({
          title: `${actionLabel} (local)`,
          message: 'Saved in this browser only.',
          variant: 'success',
        });
      }
    },
    [userId, updateMetaStore, showToast]
  );

  const handleClearNote = useCallback(
    (docId) => {
      const { store: next, changed } = setDocumentNote(userId, docId, '');
      if (changed) {
        updateMetaStore(next);
        showToast({
          title: 'Note cleared (local)',
          message: 'Click Undo to restore the previous note.',
          variant: 'info',
        });
      }
    },
    [userId, updateMetaStore, showToast]
  );

  const handleUndo = useCallback(
    (docId) => {
      const { store: next, entry } = undoDocumentMetaChange(userId, docId);
      if (!entry) return null;
      updateMetaStore(next);
      showToast({
        title: 'Change undone',
        message: `Reverted: ${entry.actionLabel}.`,
        variant: 'info',
      });
      return entry;
    },
    [userId, updateMetaStore, showToast]
  );

  const handleRedo = useCallback(
    (docId) => {
      const { store: next, entry } = redoDocumentMetaChange(userId, docId);
      if (!entry) return null;
      updateMetaStore(next);
      showToast({
        title: 'Change redone',
        message: `Re-applied: ${entry.actionLabel}.`,
        variant: 'info',
      });
      return entry;
    },
    [userId, updateMetaStore, showToast]
  );

  const handlePreview = useCallback(
    (doc) => {
      const next = incrementDocumentAccess(userId, doc.id);
      updateMetaStore(next);
      setPreviewDoc(doc);
    },
    [userId, updateMetaStore]
  );

  const handleDownload = useCallback(
    async (doc) => {
      setDownloadingId(doc.id);
      try {
        await downloadDocument(doc.id, doc.originalFilename || doc.title);
        const next = incrementDocumentAccess(userId, doc.id);
        updateMetaStore(next);
      } catch (error) {
        showToast({
          title: 'Download failed',
          message: extractApiError(error, 'Unable to download this document.'),
          variant: 'error',
        });
      } finally {
        setDownloadingId(null);
      }
    },
    [userId, updateMetaStore, showToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDocument(deleteTarget.id);
      const nextMeta = removeLocalDocumentMeta(userId, deleteTarget.id);
      updateMetaStore(nextMeta);
      setDocuments((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDetailDoc((prev) => (prev?.id === deleteTarget.id ? null : prev));
      setPreviewDoc((prev) => (prev?.id === deleteTarget.id ? null : prev));
      showToast({
        title: 'Document deleted',
        message: `"${deleteTarget.title || deleteTarget.originalFilename}" was removed.`,
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (error) {
      showToast({
        title: 'Delete failed',
        message: extractApiError(error, 'Unable to delete this document.'),
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, userId, updateMetaStore, showToast]);

  return {
    userId,
    documents,
    metaStore,
    loading,
    refreshing,
    errorMessage,
    summary,
    categoryCounts,
    downloadingId,
    deleting,
    previewDoc,
    setPreviewDoc,
    detailDoc,
    setDetailDoc,
    deleteTarget,
    setDeleteTarget,
    loadDocuments,
    handleUploaded,
    handleCategoryChange,
    handleToggleFavorite,
    handleSaveNote,
    handleClearNote,
    handleUndo,
    handleRedo,
    handlePreview,
    handleDownload,
    handleConfirmDelete,
  };
}
