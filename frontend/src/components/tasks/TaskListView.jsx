import { Check, Edit3, Eye, Trash2 } from 'lucide-react';
import { Badge } from '../common';
import { formatShortDate, getDueStatus } from '../../utils/dateUtils';
import {
  getDueBadgeVariant,
  getPriorityBadgeVariant,
  getPriorityLabel,
  isTaskOverdue,
  TASK_STATUS_OPTIONS,
} from '../../utils/taskUtils';

/**
 * Interactive task list view with completion toggle, detail trigger,
 * overdue highlighting, inline status selector, and edit/delete actions.
 */
export function TaskListView({
  tasks,
  updatingTaskId,
  onToggleComplete,
  onStatusChange,
  onViewDetail,
  onEdit,
  onDelete,
}) {
  return (
    <div className="ls-task-list" role="list" aria-label="Task list">
      {tasks.map((task) => {
        const isDone = task.status === 'COMPLETED';
        const overdue = isTaskOverdue(task);
        const dueInfo = getDueStatus(task.dueDate, task.status);
        const isUpdating = updatingTaskId === task.id;

        const rowClasses = [
          'ls-task-row',
          overdue ? 'ls-task-row--overdue' : '',
          isDone ? 'ls-task-row--completed' : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <div className={rowClasses} key={task.id} role="listitem">
            <button
              type="button"
              className={`ls-task-check-btn ${isDone ? 'ls-task-check-btn--done' : ''}`.trim()}
              disabled={isUpdating}
              onClick={() => onToggleComplete(task)}
              aria-label={
                isDone ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`
              }
              title={isDone ? 'Mark as Pending' : 'Mark as Completed'}
            >
              {isDone ? <Check size={14} strokeWidth={3} /> : null}
            </button>

            <div className="ls-task-row-main">
              <button
                type="button"
                className={`ls-task-title-btn ${isDone ? 'ls-task-title-btn--done' : ''}`.trim()}
                onClick={() => onViewDetail(task)}
              >
                {task.title}
              </button>

              {task.description ? (
                <p className="ls-task-desc-preview">{task.description}</p>
              ) : null}

              <div className="ls-task-meta-pills">
                <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                  {getPriorityLabel(task.priority)}
                </Badge>

                <Badge variant={getDueBadgeVariant(dueInfo.urgency)} size="sm" dot={overdue}>
                  {dueInfo.label}
                </Badge>

                {task.dueDate ? (
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                    Due {formatShortDate(task.dueDate)}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="ls-task-row-actions">
              <select
                aria-label={`Change status for ${task.title}`}
                className="ls-task-filter-select"
                value={task.status}
                disabled={isUpdating}
                onChange={(e) => onStatusChange(task.id, e.target.value)}
              >
                {TASK_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="ls-icon-btn"
                onClick={() => onViewDetail(task)}
                aria-label={`View details for ${task.title}`}
                title="View details"
              >
                <Eye size={15} />
              </button>

              <button
                type="button"
                className="ls-icon-btn"
                onClick={() => onEdit(task)}
                aria-label={`Edit ${task.title}`}
                title="Edit task"
              >
                <Edit3 size={15} />
              </button>

              <button
                type="button"
                className="ls-icon-btn ls-icon-btn--danger"
                onClick={() => onDelete(task)}
                aria-label={`Delete ${task.title}`}
                title="Delete task"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
