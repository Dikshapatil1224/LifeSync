import { AlertCircle, CheckCircle2, Clock3, ListTodo } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, CardHeader, EmptyState, RingProgress, Skeleton } from '../common';

function PriorityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div
      style={{
        padding: '8px 12px',
        borderRadius: 'var(--radius-sm)',
        background: 'var(--color-forest-deep)',
        color: 'var(--color-cream)',
        fontSize: '0.78125rem',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <strong>{item.name} Priority</strong>
      <div>{item.count} {item.count === 1 ? 'task' : 'tasks'}</div>
    </div>
  );
}

/**
 * "Your Life at a Glance" asymmetric visualization combining real /api/dashboard
 * metrics, SVG completion ring, segmented progress bar, and Recharts priority chart.
 */
export function LifeAtAGlanceSection({
  stats,
  tasks,
  statsError = '',
  tasksError = '',
  loading,
  onRetry,
  onCreateTask,
}) {
  if (loading) {
    return (
      <section aria-label="Your Life at a Glance">
        <div className="ls-section-bar">
          <div>
            <h2>Your Life at a Glance</h2>
            <p>Loading live metrics from your workspace...</p>
          </div>
        </div>
        <div className="ls-glance-grid">
          <Skeleton height={290} radius="var(--radius-lg)" />
          <Skeleton height={290} radius="var(--radius-lg)" />
        </div>
      </section>
    );
  }

  const statsUnavailable = Boolean(statsError && !stats);
  const total = stats?.totalTasks ?? 0;
  const completed = stats?.completedTasks ?? 0;
  const inProgress = stats?.inProgressTasks ?? 0;
  const pending = stats?.pendingTasks ?? 0;
  const overdue = stats?.overdueTasks ?? 0;

  const displayStat = (value) => (statsUnavailable ? '—' : value);

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const pctCompleted = total > 0 ? (completed / total) * 100 : 0;
  const pctInProgress = total > 0 ? (inProgress / total) * 100 : 0;
  const pctPending = total > 0 ? (pending / total) * 100 : 0;

  const priorityData = [
    {
      name: 'High',
      count: tasks.filter((t) => t.priority === 'HIGH').length,
      color: '#D66B62',
    },
    {
      name: 'Medium',
      count: tasks.filter((t) => t.priority === 'MEDIUM').length,
      color: '#C9AD7D',
    },
    {
      name: 'Low',
      count: tasks.filter((t) => t.priority === 'LOW').length,
      color: '#245747',
    },
  ];

  return (
    <section aria-label="Your Life at a Glance">
      <div className="ls-section-bar">
        <div>
          <h2>Your Life at a Glance</h2>
          <p>Live task completion, workload balance, and priority distribution</p>
        </div>
        <Badge variant="forest" dot>
          Live PostgreSQL Metrics
        </Badge>
      </div>

      <div className="ls-glance-grid">
        {/* Left Forest Green Editorial Card */}
        <Card variant="forest" padding="lg" className="ls-glance-anchor">
          <CardHeader
            title="Completion Overview"
            subtitle={
              statsUnavailable
                ? 'Summary metrics are temporarily unavailable'
                : total > 0
                  ? `${completed} of ${total} tasks completed`
                  : 'No tasks recorded yet'
            }
          />

          <div className="ls-glance-ring-row">
            <RingProgress
              value={statsUnavailable ? 0 : completionRate}
              size={128}
              strokeWidth={11}
              color="var(--color-champagne)"
              trackColor="rgba(255, 255, 255, 0.14)"
              titleColor="var(--color-cream)"
              subtitleColor="rgba(255, 253, 248, 0.72)"
              centerTitle={statsUnavailable ? '—' : null}
              centerSubtitle={statsUnavailable ? 'Unavailable' : 'Completed'}
            />

            <div className="ls-glance-legend">
              <div className="ls-glance-legend-item">
                <span className="ls-glance-legend-left">
                  <span className="ls-glance-dot" style={{ background: '#E8D7B5' }} />
                  <span>Completed</span>
                </span>
                <strong className="tabular-nums">{displayStat(completed)}</strong>
              </div>
              <div className="ls-glance-legend-item">
                <span className="ls-glance-legend-left">
                  <span className="ls-glance-dot" style={{ background: '#829B85' }} />
                  <span>In Progress</span>
                </span>
                <strong className="tabular-nums">{displayStat(inProgress)}</strong>
              </div>
              <div className="ls-glance-legend-item">
                <span className="ls-glance-legend-left">
                  <span className="ls-glance-dot" style={{ background: 'rgba(255,255,255,0.35)' }} />
                  <span>Pending</span>
                </span>
                <strong className="tabular-nums">{displayStat(pending)}</strong>
              </div>
            </div>
          </div>

          <div>
            <div className="ls-stacked-bar" aria-label="Task status distribution bar">
              <div
                className="ls-stacked-seg"
                style={{ width: `${pctCompleted}%`, background: '#E8D7B5' }}
              />
              <div
                className="ls-stacked-seg"
                style={{ width: `${pctInProgress}%`, background: '#829B85' }}
              />
              <div
                className="ls-stacked-seg"
                style={{ width: `${pctPending}%`, background: 'rgba(255,255,255,0.28)' }}
              />
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: '0.75rem',
                color: 'rgba(255,253,248,0.72)',
              }}
            >
              {statsUnavailable
                ? 'Retry above to refresh summary metrics.'
                : overdue > 0
                  ? `${overdue} overdue ${overdue === 1 ? 'task needs' : 'tasks need'} attention.`
                  : 'All active deadlines are currently on track.'}
            </div>
          </div>
        </Card>

        {/* Right Compact KPI Ribbon + Recharts Priority Distribution */}
        <Card variant="elevated" padding="lg">
          <div className="ls-metric-ribbon">
            <div className="ls-metric-cell">
              <span className="ls-metric-cell-label">
                <span>Total</span>
                <ListTodo size={14} style={{ color: 'var(--color-forest)' }} />
              </span>
              <strong className="tabular-nums">{displayStat(total)}</strong>
            </div>

            <div className="ls-metric-cell">
              <span className="ls-metric-cell-label">
                <span>In Progress</span>
                <Clock3 size={14} style={{ color: 'var(--color-champagne-deep)' }} />
              </span>
              <strong className="tabular-nums">{displayStat(inProgress)}</strong>
            </div>

            <div className="ls-metric-cell">
              <span className="ls-metric-cell-label">
                <span>Completed</span>
                <CheckCircle2 size={14} style={{ color: 'var(--color-success)' }} />
              </span>
              <strong className="tabular-nums">{displayStat(completed)}</strong>
            </div>

            <div className={`ls-metric-cell ${!statsUnavailable && overdue > 0 ? 'ls-metric-cell--danger' : ''}`}>
              <span className="ls-metric-cell-label">
                <span>Overdue</span>
                <AlertCircle
                  size={14}
                  style={{ color: !statsUnavailable && overdue > 0 ? 'var(--color-danger)' : 'var(--color-text-secondary)' }}
                />
              </span>
              <strong className="tabular-nums">{displayStat(overdue)}</strong>
            </div>
          </div>

          <CardHeader
            title="Tasks by Priority"
            subtitle="Computed directly from your saved tasks"
          />

          {tasksError && tasks.length === 0 ? (
            <EmptyState
              icon={<AlertCircle size={22} />}
              title="Priority distribution unavailable"
              description={tasksError}
              actionLabel={onRetry ? 'Retry' : undefined}
              onAction={onRetry}
            />
          ) : tasks.length > 0 ? (
            <div className="ls-chart-wrap">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={priorityData} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<PriorityTooltip />} cursor={{ fill: 'rgba(232, 215, 181, 0.22)' }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={54}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No task chart data yet"
              description="Create your first task to visualize priority distribution and completion progress."
              actionLabel="Create First Task"
              onAction={onCreateTask}
            />
          )}
        </Card>
      </div>
    </section>
  );
}
