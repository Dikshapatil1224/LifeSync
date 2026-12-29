import { AlertCircle, CheckCircle2, Circle, Clock3 } from 'lucide-react';
import { getPriorityLabel, getStatusLabel, isTaskOverdue } from '../../utils/taskUtils';

/**
 * Interactive task chip rendered inside Month cells and Week columns.
 * Distinguishes overdue, in-progress, pending, completed, and priority states.
 */
export function CalendarTaskEvent({
  task,
  onSelect,
  showPriorityBadge = false,
  priorityBadgeMode,
}) {
  const isCompleted = task.status === 'COMPLETED';
  const isInProgress = task.status === 'IN_PROGRESS';
  const overdue = isTaskOverdue(task);
  const priority = task.priority || 'MEDIUM';
  const badgeMode = priorityBadgeMode || (showPriorityBadge ? 'full' : 'none');

  const classes = [
    'ls-cal-event',
    `ls-cal-event--${priority}`,
    overdue ? 'ls-cal-event--overdue' : '',
    isCompleted ? 'ls-cal-event--completed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(task);
      }}
      title={`${task.title} • ${getPriorityLabel(priority)} Priority • ${getStatusLabel(task.status)}`}
      aria-label={`${task.title}, ${getPriorityLabel(priority)} priority, ${getStatusLabel(task.status)}${overdue ? ', overdue' : ''}`}
    >
      <span style={{ display: 'inline-flex', flexShrink: 0 }} aria-hidden="true">
        {isCompleted ? (
          <CheckCircle2 size={12} style={{ color: 'var(--color-success)' }} />
        ) : overdue ? (
          <AlertCircle size={12} style={{ color: 'var(--color-danger)' }} />
        ) : isInProgress ? (
          <Clock3 size={12} style={{ color: 'var(--color-champagne-deep)' }} />
        ) : (
          <Circle size={11} style={{ color: 'var(--color-text-secondary)' }} />
        )}
      </span>

      <span className="ls-cal-event-title">{task.title}</span>

      {badgeMode === 'compact' ? (
        <span
          className={`ls-cal-event-priority-pill ls-cal-event-priority-pill--${priority}`}
          aria-hidden="true"
        >
          {priority.slice(0, 1)}
        </span>
      ) : badgeMode === 'full' ? (
        <span
          style={{
            fontSize: '0.65rem',
            fontWeight: 700,
            color:
              priority === 'HIGH'
                ? '#a33e36'
                : priority === 'MEDIUM'
                  ? 'var(--color-champagne-deep)'
                  : 'var(--color-sage-deep)',
            flexShrink: 0,
          }}
          aria-hidden="true"
        >
          {priority}
        </span>
      ) : null}
    </button>
  );
}
