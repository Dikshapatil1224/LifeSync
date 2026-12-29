import { useMemo, useState } from 'react';
import { FolderOpen, Plus, RefreshCw, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  SkeletonList,
} from '../../components/common';
import {
  DocumentDetailModal,
  DocumentDropzone,
  DocumentFilterBar,
  DocumentGridView,
  DocumentListView,
  DocumentPreviewModal,
  DocumentUploadModal,
} from '../../components/documents';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDocumentsWorkspace } from '../../hooks/useDocumentsWorkspace';
import {
  getDocumentCategory,
  getDocumentHistory,
  getDocumentNote,
  isDocumentFavorite,
} from '../../services/documentMetadataStore';
import {
  DEFAULT_DOCUMENT_CATEGORY,
  filterAndSortDocuments,
  formatFileSize,
} from '../../utils/fileUtils';

/**
 * Full Document Center page (/documents) combining live /api/documents management,
 * drag-and-drop upload, authenticated blob previews, and browser-local categories.
 */
export function DocumentsPage() {
  const {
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
  } = useDocumentsWorkspace();

  const [viewMode, setViewMode] = useState('grid');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [fileTypeFilter, setFileTypeFilter] = useState('ALL');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest');

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [droppedFile, setDroppedFile] = useState(null);

  const filteredDocuments = useMemo(
    () =>
      filterAndSortDocuments(documents, metaStore, {
        search,
        category: categoryFilter,
        fileType: fileTypeFilter,
        favoritesOnly,
        sortBy,
      }),
    [documents, metaStore, search, categoryFilter, fileTypeFilter, favoritesOnly, sortBy]
  );

  const hasActiveFilters = Boolean(
    search.trim() ||
      categoryFilter !== 'ALL' ||
      fileTypeFilter !== 'ALL' ||
      favoritesOnly ||
      sortBy !== 'newest'
  );

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('ALL');
    setFileTypeFilter('ALL');
    setFavoritesOnly(false);
    setSortBy('newest');
  };

  const handleDropzoneSelect = (file) => {
    setDroppedFile(file);
    setUploadModalOpen(true);
  };

  const openBlankUpload = () => {
    setDroppedFile(null);
    setUploadModalOpen(true);
  };

  return (
    <div className="ls-docs-page">
      <PageHeader
        title="All Documents"
        subtitle="Upload, preview, organize, and download your official files backed by the LifeSync server."
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RefreshCw size={15} className={refreshing ? 'ls-spin' : ''} />}
              onClick={() => loadDocuments({ silent: true })}
              disabled={loading || refreshing}
            >
              Refresh
            </Button>
            <Link to="/documents/vault">
              <Button variant="outline" size="sm">
                Open Vault View
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={16} />}
              onClick={openBlankUpload}
            >
              Upload Document
            </Button>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="Could not load documents"
          description={errorMessage}
          onRetry={() => loadDocuments()}
        />
      ) : (
        <>
          <div className="ls-doc-hero-grid">
            <div className="ls-doc-stats-row">
              <div className="ls-doc-kpi">
                <span>Stored Files</span>
                <strong className="tabular-nums">{loading ? '—' : summary.total}</strong>
              </div>
              <div className="ls-doc-kpi">
                <span>PDF / Images</span>
                <strong className="tabular-nums">
                  {loading ? '—' : `${summary.pdfCount} / ${summary.imageCount}`}
                </strong>
              </div>
              <div className="ls-doc-kpi">
                <span>Total Storage</span>
                <strong className="tabular-nums">
                  {loading ? '—' : formatFileSize(summary.totalBytes)}
                </strong>
              </div>
            </div>

            <DocumentDropzone compact onFileSelected={handleDropzoneSelect} />
          </div>

          <DocumentFilterBar
            search={search}
            onSearchChange={setSearch}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            categoryCounts={categoryCounts}
            fileTypeFilter={fileTypeFilter}
            onFileTypeFilterChange={setFileTypeFilter}
            favoritesOnly={favoritesOnly}
            onFavoritesOnlyChange={setFavoritesOnly}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />

          {loading ? (
            <SkeletonList rows={5} />
          ) : documents.length === 0 ? (
            <EmptyState
              icon={<FolderOpen size={24} />}
              title="Your Document Center is empty"
              description="Drag and drop a PDF, PNG, or JPG above—or click Upload Document—to store certificates, IDs, and notices."
              actionLabel="Upload First Document"
              onAction={openBlankUpload}
            />
          ) : filteredDocuments.length === 0 ? (
            <EmptyState
              icon={<SearchX size={24} />}
              title="No matching documents"
              description="No uploaded documents match your active search, category, or file type filters."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : viewMode === 'grid' ? (
            <DocumentGridView
              documents={filteredDocuments}
              metaStore={metaStore}
              downloadingId={downloadingId}
              onToggleFavorite={handleToggleFavorite}
              onPreview={handlePreview}
              onDownload={handleDownload}
              onViewDetail={setDetailDoc}
              onDelete={setDeleteTarget}
            />
          ) : (
            <DocumentListView
              documents={filteredDocuments}
              metaStore={metaStore}
              downloadingId={downloadingId}
              onToggleFavorite={handleToggleFavorite}
              onPreview={handlePreview}
              onDownload={handleDownload}
              onViewDetail={setDetailDoc}
              onDelete={setDeleteTarget}
            />
          )}
        </>
      )}

      <DocumentUploadModal
        isOpen={uploadModalOpen}
        onClose={() => {
          setUploadModalOpen(false);
          setDroppedFile(null);
        }}
        onUploaded={handleUploaded}
        initialFile={droppedFile}
        initialCategory={
          categoryFilter !== 'ALL' ? categoryFilter : DEFAULT_DOCUMENT_CATEGORY
        }
      />

      <DocumentPreviewModal
        document={previewDoc}
        onClose={() => setPreviewDoc(null)}
        onDownload={handleDownload}
        downloading={Boolean(previewDoc && downloadingId === previewDoc.id)}
      />

      <DocumentDetailModal
        document={detailDoc}
        category={detailDoc ? getDocumentCategory(metaStore, detailDoc.id) : DEFAULT_DOCUMENT_CATEGORY}
        isFavorite={detailDoc ? isDocumentFavorite(metaStore, detailDoc.id) : false}
        note={detailDoc ? getDocumentNote(metaStore, detailDoc.id) : ''}
        history={detailDoc ? getDocumentHistory(metaStore, detailDoc.id) : { entries: [], cursor: -1 }}
        onClose={() => setDetailDoc(null)}
        onCategoryChange={handleCategoryChange}
        onToggleFavorite={handleToggleFavorite}
        onSaveNote={handleSaveNote}
        onClearNote={handleClearNote}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onPreview={(doc) => {
          setDetailDoc(null);
          handlePreview(doc);
        }}
        onDownload={handleDownload}
        onDelete={(doc) => {
          setDetailDoc(null);
          setDeleteTarget(doc);
        }}
        downloading={Boolean(detailDoc && downloadingId === detailDoc.id)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Document"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title || deleteTarget.originalFilename}"? This removes the file from your LifeSync storage.`
            : ''
        }
        confirmLabel="Delete Document"
        loading={deleting}
      />
    </div>
  );
}
