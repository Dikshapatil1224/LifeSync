import { CheckCircle2, FileText, ListPlus } from 'lucide-react';
import { Card, CardHeader, EmptyState, SkeletonList } from '../common';
import { formatRelativeDateTime } from '../../utils/dateUtils';

/**
 * Displays recent workspace activity derived strictly from real tasks and documents.
 */
export function RecentActivityFeed({
  tasks,
  documents,
  tasksError = '',
  docsError = '',
  loading,
}) {
  const taskEvents = tasks.map((task) => ({
    id: `task-${task.id}`,
    timestamp: task.createdAt ? new Date(task.createdAt).getTime() : 0,
    timeLabel: formatRelativeDateTime(task.createdAt),
    title: task.status === 'COMPLETED' ? 'Task completed' : 'Task created',
    detail: task.title,
    type: task.status === 'COMPLETED' ? 'done' : 'task',
  }));

  const docEvents = documents.map((doc) => ({
    id: `doc-${doc.id}`,
    timestamp: doc.uploadedAt ? new Date(doc.uploadedAt).getTime() : 0,
    timeLabel: formatRelativeDateTime(doc.uploadedAt),
    title: 'Document uploaded',
    detail: doc.title || doc.originalFilename,
    type: 'doc',
  }));

  const recent = [...taskEvents, ...docEvents]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 6);

  return (
    <Card variant="elevated" padding="lg">
      <CardHeader
        title="Recent Activity"
        subtitle="Real updates from your tasks and uploaded files"
      />

      {loading ? (
        <SkeletonList rows={4} />
      ) : recent.length === 0 && (tasksError || docsError) ? (
        <EmptyState
          title="Activity feed unavailable"
          description="Some workspace activity sources failed to load. Use Retry above to refresh."
        />
      ) : recent.length === 0 ? (
        <EmptyState
          title="No workspace activity yet"
          description="Your recent task updates and document uploads will appear here chronologically."
        />
      ) : (
        <div>
          {tasksError || docsError ? (
            <p className="ls-partial-inline-note" role="status">
              Showing available entries; latest{' '}
              {tasksError && docsError
                ? 'task and document updates'
                : tasksError
                  ? 'task updates'
                  : 'document updates'}{' '}
              could not be loaded.
            </p>
          ) : null}
          {recent.map((item) => {
            const isDoc = item.type === 'doc';
            const isDone = item.type === 'done';
            return (
              <div className="ls-activity-row" key={item.id}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    background: isDoc
                      ? 'var(--color-champagne-soft)'
                      : isDone
                        ? 'var(--color-success-soft)'
                        : 'var(--color-forest-soft)',
                    color: isDoc
                      ? 'var(--color-champagne-deep)'
                      : isDone
                        ? 'var(--color-success)'
                        : 'var(--color-forest)',
                  }}
                >
                  {isDoc ? (
                    <FileText size={15} />
                  ) : isDone ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <ListPlus size={15} />
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{item.title}</div>
                  <div
                    style={{
                      fontSize: '0.78125rem',
                      color: 'var(--color-text-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.detail}
                  </div>
                </div>

                <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  {item.timeLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
