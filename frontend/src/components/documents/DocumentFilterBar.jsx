import { LayoutGrid, List, RotateCcw, Search, Star, X } from 'lucide-react';
import { Button, DemoBadge, Tabs } from '../common';
import { DOCUMENT_CATEGORIES } from '../../utils/fileUtils';

/**
 * Search, category pills, file-type filter, favorites toggle, sort, and Grid/List switcher.
 */
export function DocumentFilterBar({
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  categoryCounts,
  fileTypeFilter,
  onFileTypeFilterChange,
  favoritesOnly,
  onFavoritesOnlyChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
  hasActiveFilters,
  onResetFilters,
}) {
  const viewTabs = [
    { id: 'grid', label: 'Grid', icon: <LayoutGrid size={14} /> },
    { id: 'list', label: 'List', icon: <List size={14} /> },
  ];

  return (
    <div className="ls-doc-filter-stack">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="ls-task-toolbar-left">
          <div className="ls-task-search">
            <Search size={15} style={{ color: 'var(--color-text-secondary)', flexShrink: 0 }} />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title, filename, or description..."
              aria-label="Search documents"
            />
            {search ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--color-text-secondary)',
                  display: 'flex',
                  padding: 2,
                }}
              >
                <X size={14} />
              </button>
            ) : null}
          </div>

          <select
            aria-label="Filter by file type"
            className="ls-task-filter-select"
            value={fileTypeFilter}
            onChange={(e) => onFileTypeFilterChange(e.target.value)}
          >
            <option value="ALL">All File Types</option>
            <option value="PDF">PDF Only</option>
            <option value="IMAGE">Images (PNG / JPG)</option>
          </select>

          <select
            aria-label="Sort documents"
            className="ls-task-filter-select"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
          >
            <option value="newest">Sort: Newest Uploaded</option>
            <option value="oldest">Sort: Oldest Uploaded</option>
            <option value="nameAsc">Sort: Name (A–Z)</option>
            <option value="sizeDesc">Sort: Largest Size</option>
          </select>

          <Button
            variant={favoritesOnly ? 'champagne' : 'outline'}
            size="sm"
            leftIcon={<Star size={14} fill={favoritesOnly ? 'currentColor' : 'none'} />}
            onClick={() => onFavoritesOnlyChange(!favoritesOnly)}
          >
            Favorites
          </Button>

          {hasActiveFilters ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw size={14} />}
              onClick={onResetFilters}
            >
              Reset
            </Button>
          ) : null}
        </div>

        <Tabs tabs={viewTabs} activeTab={viewMode} onChange={onViewModeChange} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div className="ls-doc-category-pills" role="group" aria-label="Filter by document category">
          <button
            type="button"
            className={`ls-cat-pill ${categoryFilter === 'ALL' ? 'ls-cat-pill--active' : ''}`.trim()}
            onClick={() => onCategoryFilterChange('ALL')}
          >
            <span>All</span>
            <span className="tabular-nums">({categoryCounts.ALL || 0})</span>
          </button>

          {DOCUMENT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`ls-cat-pill ${categoryFilter === category ? 'ls-cat-pill--active' : ''}`.trim()}
              onClick={() =>
                onCategoryFilterChange(categoryFilter === category ? 'ALL' : category)
              }
            >
              <span>{category}</span>
              <span className="tabular-nums">({categoryCounts[category] || 0})</span>
            </button>
          ))}
        </div>

        <DemoBadge label="Categories & Favorites: Local Browser Metadata" />
      </div>
    </div>
  );
}
