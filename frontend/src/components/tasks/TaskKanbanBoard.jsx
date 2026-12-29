import { Check, Edit3, Plus, Trash2 } from 'lucide-react';
import { Badge, Button } from '../common';
import { getDueStatus } from '../../utils/dateUtils';
import {
  getDueBadgeVariant,
  getPriorityBadgeVariant,
  getPriorityLabel,
  isTaskOverdue,
  TASK_STATUS_OPTIONS,
} from '../../utils/taskUtils';

const COLUMNS = [
  { status: 'PENDING', title: 'Pending', emptyText: 'No pending tasks match your filters.' },
  { status: 'IN_PROGRESS', title: 'In Progress', emptyText: 'No tasks currently in progress.' },
  { status: 'COMPLETED', title: 'Completed', emptyText: 'No completed tasks yet.' },
];

/**
 * 3-column Kanban board grouped by Pending, In Progress, and Completed statuses
 * with accessible status controls, quick-add per column, and edit/delete actions.
 */
export function TaskKanbanBoard({
  tasks,
  updatingTaskId,
  onStatusChange,
  onViewDetail,
  onEdit,
  onDelete,
  onCreateInColumn,
}) {
  return (
    <div className="ls-kanban-grid" aria-label="Task Kanban board">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((task) => task.status === col.status);

        return (
          <section className="ls-kanban-col" key={col.status} aria-label={`${col.title} column`}>
            <div className="ls-kanban-col-head">
              <div className="ls-kanban-col-title">
                <span className={`ls-kanban-col-dot ls-kanban-col-dot--${col.status}`} aria-hidden="true" />
                <span>{col.title}</span>
                <Badge variant="neutral" size="sm">
                  <span className="tabular-nums">{colTasks.length}</span>
                </Badge>
              </div>

              <button
                type="button"
                className="ls-icon-btn"
                onClick={() => onCreateInColumn(col.status)}
                aria-label={`Add task to ${col.title}`}
                title={`Add task to ${col.title}`}
              >
                <Plus size={15} />
              </button>
            </div>

            <div className="ls-kanban-cards">
              {colTasks.length === 0 ? (
                <div className="ls-kanban-empty">{col.emptyText}</div>
              ) : (
                colTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  const dueInfo = getDueStatus(task.dueDate, task.status);
                  const isUpdating = updatingTaskId === task.id;
                  const isDone = task.status === 'COMPLETED';

                  return (
                    <article
                      key={task.id}
                      className={`ls-kanban-card ${overdue ? 'ls-kanban-card--overdue' : ''}`.trim()}
                    >
                      <div>
                        <button
                          type="button"
                          className={`ls-task-title-btn ${isDone ? 'ls-task-title-btn--done' : ''}`.trim()}
                          onClick={() => onViewDetail(task)}
                        >
                          {task.title}
                        </button>
                        {task.description ? (
                          <p
                            style={{
                              marginTop: 5,
                              fontSize: '0.8rem',
                              color: 'var(--color-text-secondary)',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {task.description}
                          </p>
                        ) : null}
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                          {getPriorityLabel(task.priority)}
                        </Badge>
                        <Badge variant={getDueBadgeVariant(dueInfo.urgency)} size="sm" dot={overdue}>
                          {dueInfo.label}
                        </Badge>
                      </div>

                      <div className="ls-kanban-card-footer">
                        <select
                          aria-label={`Move "${task.title}" to status`}
                          className="ls-task-filter-select"
                          style={{ height: 30, fontSize: '0.75rem' }}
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

                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          {!isDone ? (
                            <Button
                              variant="outline"
                              size="sm"
                              style={{ height: 30, padding: '0 8px' }}
                              loading={isUpdating}
                              onClick={() => onStatusChange(task.id, 'COMPLETED')}
                              title="Mark Completed"
                              aria-label={`Mark "${task.title}" completed`}
                            >
                              <Check size={13} />
                            </Button>
                          ) : null}
                          <button
                            type="button"
                            className="ls-icon-btn"
                            style={{ width: 30, height: 30 }}
                            onClick={() => onEdit(task)}
                            aria-label={`Edit ${task.title}`}
                            title="Edit task"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="ls-icon-btn ls-icon-btn--danger"
                            style={{ width: 30, height: 30 }}
                            onClick={() => onDelete(task)}
                            aria-label={`Delete ${task.title}`}
                            title="Delete task"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
