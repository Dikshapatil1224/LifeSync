import { AlertCircle, ArrowUpRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardHeader, EmptyState, SkeletonList } from '../common';
import { getDueStatus, parseLocalDate } from '../../utils/dateUtils';
import {
  computeTaskUrgencyScore,
  getPriorityBadgeVariant,
  TASK_STATUS_OPTIONS,
} from '../../utils/taskUtils';

/**
 * Displays active tasks ordered by computed urgency (deadline + priority)
 * with inline status transition calling PATCH /api/tasks/{taskId}/status.
 */
export function PriorityTasksPanel({
  tasks,
  errorMessage = '',
  loading,
  updatingTaskId,
  onRetry,
  onStatusChange,
  onCreateTask,
}) {
  const prioritized = tasks
    .filter((t) => t.status !== 'COMPLETED')
    .sort((a, b) => {
      const diff = computeTaskUrgencyScore(b) - computeTaskUrgencyScore(a);
      if (diff !== 0) return diff;
      const da = parseLocalDate(a.dueDate)?.getTime() ?? Infinity;
      const db = parseLocalDate(b.dueDate)?.getTime() ?? Infinity;
      return da - db;
    })
    .slice(0, 5);

  return (
    <Card variant="elevated" padding="lg">
      <CardHeader
        title="Priority Focus Queue"
        subtitle="Ranked by deadline urgency and priority level"
        action={
          <Link to="/tasks">
            <Button variant="ghost" size="sm" rightIcon={<ArrowUpRight size={14} />}>
              All Tasks
            </Button>
          </Link>
        }
      />

      {loading ? (
        <SkeletonList rows={3} />
      ) : errorMessage && tasks.length === 0 ? (
        <EmptyState
          icon={<AlertCircle size={22} />}
          title="Could not load priority queue"
          description={errorMessage}
          actionLabel={onRetry ? 'Retry' : undefined}
          onAction={onRetry}
        />
      ) : prioritized.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={22} />}
          title="Everything caught up"
          description="You have no pending or in-progress tasks. Create a new task whenever you're ready."
          actionLabel="Create Task"
          onAction={onCreateTask}
        />
      ) : (
        <div className="ls-priority-list">
          {prioritized.map((task) => {
            const dueInfo = getDueStatus(task.dueDate, task.status);
            return (
              <div className="ls-priority-row" key={task.id}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-text-primary)' }}>
                    {task.title}
                  </div>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                    <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                      {task.priority}
                    </Badge>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                      {dueInfo.label}
                    </span>
                  </div>
                </div>

                <select
                  aria-label={`Change status for ${task.title}`}
                  className="ls-status-select"
                  value={task.status}
                  disabled={updatingTaskId === task.id}
                  onChange={(e) => onStatusChange(task.id, e.target.value)}
                >
                  {TASK_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
