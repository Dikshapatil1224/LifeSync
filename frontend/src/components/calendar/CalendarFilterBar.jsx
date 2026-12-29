import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '../common';

/**
 * Search and filter controls for Calendar views and Upcoming Deadlines panel.
 */
export function CalendarFilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  hasActiveFilters,
  onResetFilters,
  matchedCount,
  totalCount,
}) {
  return (
    <div className="ls-task-toolbar">
      <div className="ls-task-toolbar-left">
        <div className="ls-task-search">
          <Search size={15} style={{ color: 'var(--color-text-secondary)', flexShrink: 0 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search calendar tasks by title..."
            aria-label="Search calendar tasks"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear calendar search"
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
          aria-label="Filter calendar by status"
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
          aria-label="Filter calendar by priority"
          className="ls-task-filter-select"
          value={priorityFilter}
          onChange={(e) => onPriorityFilterChange(e.target.value)}
        >
          <option value="ALL">All Priorities</option>
          <option value="HIGH">High Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="LOW">Low Priority</option>
        </select>

        {hasActiveFilters ? (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw size={14} />}
            onClick={onResetFilters}
          >
            Reset Filters
          </Button>
        ) : null}
      </div>

      <div
        className="tabular-nums"
        style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}
      >
        Showing {matchedCount} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'}
      </div>
    </div>
  );
}
