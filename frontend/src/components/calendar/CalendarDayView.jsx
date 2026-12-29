import { CalendarPlus, Check, Edit3, Plus } from 'lucide-react';
import { formatDateKey, getDueStatus } from '../../utils/dateUtils';
import { isSameDay, startOfLocalDay } from '../../utils/calendarUtils';
import {
  getDueBadgeVariant,
  getPriorityBadgeVariant,
  getPriorityLabel,
  isTaskOverdue,
  TASK_STATUS_OPTIONS,
} from '../../utils/taskUtils';
import { Badge, Button, EmptyState } from '../common';

/**
 * Focused Day View grouped strictly by dueDate into Active Deadlines and
 * "Completed Tasks Due on This Date" (since backend does not store completedAt).
 */
export function CalendarDayView({
  anchorDate,
  tasksByDate,
  updatingTaskId,
  onCreateOnDate,
  onSelectTask,
  onEditTask,
  onStatusChange,
}) {
  const dateKey = formatDateKey(anchorDate);
  const dayTasks = tasksByDate.get(dateKey) || [];
  const isToday = isSameDay(anchorDate, startOfLocalDay());

  const activeTasks = dayTasks.filter((t) => t.status !== 'COMPLETED');
  const completedDueTasks = dayTasks.filter((t) => t.status === 'COMPLETED');

  const fullLabel = anchorDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const renderTaskRow = (task) => {
    const isDone = task.status === 'COMPLETED';
    const overdue = isTaskOverdue(task);
    const dueInfo = getDueStatus(task.dueDate, task.status);
    const isUpdating = updatingTaskId === task.id;

    const itemClasses = [
      'ls-day-agenda-item',
      `ls-day-agenda-item--${task.priority || 'MEDIUM'}`,
      overdue ? 'ls-day-agenda-item--overdue' : '',
      isDone ? 'ls-day-agenda-item--completed' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={itemClasses} key={task.id}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, minWidth: 0, flex: 1 }}>
          <button
            type="button"
            className={`ls-task-check-btn ${isDone ? 'ls-task-check-btn--done' : ''}`.trim()}
            disabled={isUpdating}
            onClick={() => onStatusChange(task.id, isDone ? 'PENDING' : 'COMPLETED')}
            aria-label={isDone ? `Reopen "${task.title}"` : `Mark "${task.title}" as completed`}
          >
            {isDone ? <Check size={14} strokeWidth={3} /> : null}
          </button>

          <div style={{ minWidth: 0, flex: 1 }}>
            <button
              type="button"
              className={`ls-task-title-btn ${isDone ? 'ls-task-title-btn--done' : ''}`.trim()}
              onClick={() => onSelectTask(task)}
            >
              {task.title}
            </button>
            {task.description ? (
              <p
                style={{
                  marginTop: 4,
                  fontSize: '0.8125rem',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {task.description}
              </p>
            ) : null}
            <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                {getPriorityLabel(task.priority)}
              </Badge>
              <Badge variant={getDueBadgeVariant(dueInfo.urgency)} size="sm" dot={overdue}>
                {dueInfo.label}
              </Badge>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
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
            onClick={() => onEditTask(task)}
            aria-label={`Edit ${task.title}`}
            title="Edit task"
          >
            <Edit3 size={15} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="ls-day-view">
      <div className="ls-day-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h3>{fullLabel}</h3>
            {isToday ? (
              <Badge variant="champagne" size="sm">
                Today
              </Badge>
            ) : null}
          </div>
          <p>
            {dayTasks.length === 0
              ? 'No tasks due on this date.'
              : `${activeTasks.length} active • ${completedDueTasks.length} completed due on this date`}
          </p>
        </div>

        <Button
          variant="champagne"
          size="sm"
          leftIcon={<Plus size={15} />}
          onClick={() => onCreateOnDate(dateKey)}
        >
          Add Task for This Date
        </Button>
      </div>

      {dayTasks.length === 0 ? (
        <EmptyState
          icon={<CalendarPlus size={24} />}
          title="No tasks due on this date"
          description="Schedule a task or deadline for this day and it will sync immediately with My Tasks and Dashboard."
          actionLabel="Schedule Task on This Date"
          onAction={() => onCreateOnDate(dateKey)}
        />
      ) : (
        <>
          <div>
            <div className="ls-day-section-title">
              <span>Active &amp; Upcoming Deadlines</span>
              <Badge variant="forest" size="sm">
                <span className="tabular-nums">{activeTasks.length}</span>
              </Badge>
            </div>
            {activeTasks.length === 0 ? (
              <p style={{ fontSize: '0.84375rem', color: 'var(--color-text-secondary)' }}>
                All tasks due on this date are completed.
              </p>
            ) : (
              <div className="ls-day-agenda-list">{activeTasks.map(renderTaskRow)}</div>
            )}
          </div>

          {completedDueTasks.length > 0 ? (
            <div>
              <div className="ls-day-section-title">
                <span>Completed Tasks Due on This Date</span>
                <Badge variant="success" size="sm">
                  <span className="tabular-nums">{completedDueTasks.length}</span>
                </Badge>
              </div>
              <div className="ls-day-agenda-list">{completedDueTasks.map(renderTaskRow)}</div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
