import { useMemo, useState } from 'react';
import { Clock3, Eye, FolderLock, Plus, RefreshCw, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  DemoBadge,
  EmptyState,
  ErrorState,
  SkeletonList,
} from '../../components/common';
import {
  DocumentDetailModal,
  DocumentGridView,
  DocumentListView,
  DocumentPreviewModal,
  DocumentUploadModal,
} from '../../components/documents';
import { PageHeader } from '../../components/layout/PageHeader';
import { useDocumentsWorkspace } from '../../hooks/useDocumentsWorkspace';
import {
  getDocumentAccessCount,
  getDocumentCategory,
  getDocumentHistory,
  getDocumentNote,
  isDocumentFavorite,
} from '../../services/documentMetadataStore';
import { formatRelativeDateTime } from '../../utils/dateUtils';
import {
  DEFAULT_DOCUMENT_CATEGORY,
  DOCUMENT_CATEGORIES,
  formatFileSize,
  isPreviewableDocument,
} from '../../utils/fileUtils';

/**
 * Dedicated Document Vault (/documents/vault) organizing live /api/documents records into
 * Favorites, Recently Uploaded, Frequently Used, and Category collections.
 * Honest access indicator: Account-scoped JWT access (does not claim file encryption).
 */
export function DocumentVaultPage() {
  const {
    documents,
    metaStore,
    loading,
    refreshing,
    errorMessage,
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

  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [viewMode, setViewMode] = useState('grid');
  const [uploadOpen, setUploadOpen] = useState(false);

  const favoriteDocs = useMemo(
    () => documents.filter((doc) => isDocumentFavorite(metaStore, doc.id)),
    [documents, metaStore]
  );

  const recentDocs = useMemo(
    () =>
      [...documents]
        .sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0))
        .slice(0, 4),
    [documents]
  );

  const frequentDocs = useMemo(
    () =>
      documents
        .filter((doc) => getDocumentAccessCount(metaStore, doc.id) > 0)
        .sort(
          (a, b) =>
            getDocumentAccessCount(metaStore, b.id) - getDocumentAccessCount(metaStore, a.id)
        )
        .slice(0, 4),
    [documents, metaStore]
  );

  const categoryFilteredDocs = useMemo(() => {
    if (selectedCategory === 'ALL') return documents;
    return documents.filter((doc) => getDocumentCategory(metaStore, doc.id) === selectedCategory);
  }, [documents, metaStore, selectedCategory]);

  return (
    <div className="ls-docs-page">
      <PageHeader
        title="Document Vault"
        subtitle="Curated views of your official documents across favorites, recent uploads, and categories."
        isPrototype
        prototypeLabel="Hybrid: Live Files + Local Vault Pins"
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
            <Link to="/documents">
              <Button variant="outline" size="sm">
                All Documents
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={16} />}
              onClick={() => setUploadOpen(true)}
            >
              Add to Vault
            </Button>
          </>
        }
      />

      <div className="ls-vault-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              background: 'rgba(232, 215, 181, 0.14)',
              color: 'var(--color-champagne)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FolderLock size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.96875rem' }}>
              Account-Scoped Access Status
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'rgba(255, 253, 248, 0.78)' }}>
              Documents are protected per user account via JWT authentication. Files are stored directly by the backend without additional encryption layers.
            </div>
          </div>
        </div>
        <Badge variant="champagne" size="md" icon={<ShieldCheck size={14} />}>
          JWT Authenticated
        </Badge>
      </div>

      {errorMessage ? (
        <ErrorState
          title="Unable to load Document Vault"
          description={errorMessage}
          onRetry={() => loadDocuments()}
        />
      ) : loading ? (
        <SkeletonList rows={5} />
      ) : documents.length === 0 ? (
        <EmptyState
          icon={<FolderLock size={24} />}
          title="No documents in your Vault yet"
          description="Upload PDFs or images to organize your Academic, Identity, Career, Financial, and Scholarship records."
          actionLabel="Upload First Document"
          onAction={() => setUploadOpen(true)}
        />
      ) : (
        <>
          {/* Vault Shelves: Favorites + Recently Uploaded & Frequently Used */}
          <div className="ls-vault-shelves">
            <Card variant="elevated" padding="lg">
              <CardHeader
                title="Pinned Favorites"
                subtitle="Starred files stored in this browser"
                action={<DemoBadge label="Local Pins" />}
              />
              {favoriteDocs.length === 0 ? (
                <p style={{ fontSize: '0.84375rem', color: 'var(--color-text-secondary)' }}>
                  Click the star icon on any document to pin it here for quick access.
                </p>
              ) : (
                <div>
                  {favoriteDocs.slice(0, 4).map((doc) => (
                    <div className="ls-vault-item-row" key={doc.id}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <Star size={15} fill="currentColor" style={{ color: '#9e6f24', flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <button
                            type="button"
                            className="ls-doc-card-title"
                            style={{ fontSize: '0.875rem' }}
                            onClick={() => setDetailDoc(doc)}
                          >
                            {doc.title || doc.originalFilename}
                          </button>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                            {getDocumentCategory(metaStore, doc.id)} • {formatFileSize(doc.fileSize)}
                          </div>
                        </div>
                      </div>
                      {isPreviewableDocument(doc) ? (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye size={14} />}
                          onClick={() => handlePreview(doc)}
                        >
                          Open
                        </Button>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card variant="elevated" padding="lg">
              <CardHeader
                title={frequentDocs.length > 0 ? 'Frequently Used & Recent' : 'Recently Uploaded'}
                subtitle={
                  frequentDocs.length > 0
                    ? 'Most previewed/downloaded files in this browser'
                    : 'Latest documents uploaded to your server storage'
                }
                action={<Clock3 size={17} style={{ color: 'var(--color-forest)' }} />}
              />
              <div>
                {(frequentDocs.length > 0 ? frequentDocs : recentDocs).map((doc) => {
                  const hits = getDocumentAccessCount(metaStore, doc.id);
                  return (
                    <div className="ls-vault-item-row" key={doc.id}>
                      <div style={{ minWidth: 0 }}>
                        <button
                          type="button"
                          className="ls-doc-card-title"
                          style={{ fontSize: '0.875rem' }}
                          onClick={() => setDetailDoc(doc)}
                        >
                          {doc.title || doc.originalFilename}
                        </button>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                          {hits > 0
                            ? `${hits} local ${hits === 1 ? 'access' : 'accesses'}`
                            : `Uploaded ${formatRelativeDateTime(doc.uploadedAt)}`}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetailDoc(doc)}
                      >
                        Details
                      </Button>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Category Collection Browser */}
          <Card variant="default" padding="lg">
            <CardHeader
              title="Browse Vault by Category"
              subtitle="Organize your live documents into Academic, Identity, Career, Financial, Scholarships, and Other"
              action={
                <div style={{ display: 'flex', gap: 6 }}>
                  <Button
                    variant={viewMode === 'grid' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    Grid
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    List
                  </Button>
                </div>
              }
            />

            <div className="ls-doc-category-pills" style={{ marginBottom: 18 }}>
              <button
                type="button"
                className={`ls-cat-pill ${selectedCategory === 'ALL' ? 'ls-cat-pill--active' : ''}`.trim()}
                onClick={() => setSelectedCategory('ALL')}
              >
                All ({categoryCounts.ALL || 0})
              </button>
              {DOCUMENT_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`ls-cat-pill ${selectedCategory === category ? 'ls-cat-pill--active' : ''}`.trim()}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category} ({categoryCounts[category] || 0})
                </button>
              ))}
            </div>

            {categoryFilteredDocs.length === 0 ? (
              <EmptyState
                title={`No documents in ${selectedCategory}`}
                description="Assign existing documents to this category from their Details view, or upload a new file directly into it."
                actionLabel={`Upload to ${selectedCategory}`}
                onAction={() => setUploadOpen(true)}
              />
            ) : viewMode === 'grid' ? (
              <DocumentGridView
                documents={categoryFilteredDocs}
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
                documents={categoryFilteredDocs}
                metaStore={metaStore}
                downloadingId={downloadingId}
                onToggleFavorite={handleToggleFavorite}
                onPreview={handlePreview}
                onDownload={handleDownload}
                onViewDetail={setDetailDoc}
                onDelete={setDeleteTarget}
              />
            )}
          </Card>
        </>
      )}

      <DocumentUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={handleUploaded}
        initialCategory={
          selectedCategory !== 'ALL' ? selectedCategory : DEFAULT_DOCUMENT_CATEGORY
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
