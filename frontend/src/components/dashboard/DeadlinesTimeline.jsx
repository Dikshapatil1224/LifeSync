import { AlertCircle, ArrowUpRight, CalendarClock, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, CardHeader, EmptyState, SkeletonList } from '../common';
import { getDueStatus, parseLocalDate } from '../../utils/dateUtils';

const URGENCY_BADGE = {
  overdue: 'danger',
  today: 'warning',
  soon: 'champagne',
  upcoming: 'forest',
};

/**
 * Vertical timeline showing upcoming and overdue task deadlines sorted chronologically.
 */
export function DeadlinesTimeline({
  tasks,
  errorMessage = '',
  loading,
  updatingTaskId,
  onRetry,
  onMarkComplete,
  onCreateTask,
}) {
  const deadlineTasks = tasks
    .filter((task) => task.status !== 'COMPLETED' && task.dueDate)
    .sort((a, b) => {
      const da = parseLocalDate(a.dueDate)?.getTime() ?? Infinity;
      const db = parseLocalDate(b.dueDate)?.getTime() ?? Infinity;
      return da - db;
    })
    .slice(0, 5);

  return (
    <Card variant="elevated" padding="lg">
      <CardHeader
        title="Deadlines Timeline"
        subtitle="Active tasks ordered by nearest due date"
        action={
          <Link to="/calendar">
            <Button variant="ghost" size="sm" rightIcon={<ArrowUpRight size={14} />}>
              Calendar
            </Button>
          </Link>
        }
      />

      {loading ? (
        <SkeletonList rows={3} />
      ) : errorMessage && tasks.length === 0 ? (
        <EmptyState
          icon={<AlertCircle size={22} />}
          title="Could not load deadlines"
          description={errorMessage}
          actionLabel={onRetry ? 'Retry' : undefined}
          onAction={onRetry}
        />
      ) : deadlineTasks.length === 0 ? (
        <EmptyState
          icon={<CalendarClock size={22} />}
          title="No upcoming deadlines"
          description="Tasks with due dates that are still pending or in progress appear here."
          actionLabel="Add Task with Due Date"
          onAction={onCreateTask}
        />
      ) : (
        <div className="ls-timeline">
          {deadlineTasks.map((task) => {
            const dueInfo = getDueStatus(task.dueDate, task.status);
            const badgeVariant = URGENCY_BADGE[dueInfo.urgency] || 'neutral';
            const isUpdating = updatingTaskId === task.id;

            return (
              <div className="ls-timeline-item" key={task.id}>
                <span className={`ls-timeline-node ls-timeline-node--${dueInfo.urgency}`} aria-hidden="true" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
                    {task.title}
                  </div>
                  {task.description ? (
                    <div
                      style={{
                        marginTop: 2,
                        fontSize: '0.78125rem',
                        color: 'var(--color-text-secondary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {task.description}
                    </div>
                  ) : null}
                  <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <Badge variant={badgeVariant} size="sm">
                      {dueInfo.label}
                    </Badge>
                    <Badge
                      variant={task.priority === 'HIGH' ? 'danger' : task.priority === 'MEDIUM' ? 'champagne' : 'sage'}
                      size="sm"
                    >
                      {task.priority}
                    </Badge>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Check size={14} />}
                  loading={isUpdating}
                  onClick={() => onMarkComplete(task.id)}
                >
                  Done
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
