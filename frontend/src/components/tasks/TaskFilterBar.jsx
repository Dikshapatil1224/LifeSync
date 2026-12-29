import { Kanban, List, RotateCcw, Search, X } from 'lucide-react';
import { Button, Tabs } from '../common';

/**
 * Toolbar providing real-time search, status/priority filtering, sorting, and List/Kanban toggle.
 */
export function TaskFilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
  hasActiveFilters,
  onResetFilters,
}) {
  const viewTabs = [
    { id: 'list', label: 'List', icon: <List size={14} /> },
    { id: 'kanban', label: 'Kanban', icon: <Kanban size={14} /> },
  ];

  return (
    <div className="ls-task-toolbar">
      <div className="ls-task-toolbar-left">
        <div className="ls-task-search">
          <Search size={15} style={{ color: 'var(--color-text-secondary)', flexShrink: 0 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title or description..."
            aria-label="Search tasks"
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
          aria-label="Filter by status"
          className="ls-task-filter-select"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="OVERDUE">Overdue Only</option>
        </select>

        <select
          aria-label="Filter by priority"
          className="ls-task-filter-select"
          value={priorityFilter}
          onChange={(e) => onPriorityFilterChange(e.target.value)}
        >
          <option value="ALL">All Priorities</option>
          <option value="HIGH">High Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="LOW">Low Priority</option>
        </select>

        <select
          aria-label="Sort tasks"
          className="ls-task-filter-select"
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value)}
        >
          <option value="smart">Sort: Smart Priority</option>
          <option value="dueDateAsc">Sort: Earliest Due Date</option>
          <option value="dueDateDesc">Sort: Latest Due Date</option>
          <option value="priorityDesc">Sort: Highest Priority</option>
          <option value="createdDesc">Sort: Newest Created</option>
          <option value="titleAsc">Sort: Title (A–Z)</option>
        </select>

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

      <div className="ls-task-toolbar-right">
        <Tabs tabs={viewTabs} activeTab={viewMode} onChange={onViewModeChange} />
      </div>
    </div>
  );
}
