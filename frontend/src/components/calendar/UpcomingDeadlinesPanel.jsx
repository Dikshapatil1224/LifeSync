import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  ChevronRight,
  Flame,
  Inbox,
} from 'lucide-react';
import { formatShortDate, getDueStatus } from '../../utils/dateUtils';
import { getUpcomingDeadlineBuckets } from '../../utils/calendarUtils';
import { getDueBadgeVariant, getPriorityBadgeVariant, getPriorityLabel } from '../../utils/taskUtils';
import { Badge, Card, CardHeader, EmptyState, SkeletonList } from '../common';

const SECTION_PREVIEW_LIMITS = {
  overdue: 5,
  highPriority: 4,
  upcoming: 5,
  later: 4,
  unscheduled: 5,
};

/**
 * Sticky side rail partitioning all active (non-completed) tasks into disjoint buckets:
 * Overdue, High-Priority Deadlines, Upcoming (Next 7 Days), Later Deadlines (8+ Days),
 * and Unscheduled (No Due Date). Each capped section shows accurate total counts and
 * an interactive "+N more" / "Show less" toggle so every eligible task stays discoverable.
 */
export function UpcomingDeadlinesPanel({
  tasks,
  loading,
  statusFilter = 'ALL',
  onNavigateToDate,
  onSelectTask,
}) {
  const [expanded, setExpanded] = useState({
    overdue: false,
    highPriority: false,
    upcoming: false,
    later: false,
    unscheduled: false,
  });

  const { overdue, highPriority, upcoming, later, unscheduled } = useMemo(
    () => getUpcomingDeadlineBuckets(tasks),
    [tasks]
  );

  const toggleSection = (key) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hasAny =
    overdue.length > 0 ||
    highPriority.length > 0 ||
    upcoming.length > 0 ||
    later.length > 0 ||
    unscheduled.length > 0;

  const renderToggle = (sectionKey, totalCount, limit) => {
    if (totalCount <= limit) return null;
    const isExpanded = Boolean(expanded[sectionKey]);
    const hiddenCount = totalCount - limit;
    return (
      <button
        type="button"
        className="ls-deadline-more-btn"
        aria-expanded={isExpanded}
        onClick={() => toggleSection(sectionKey)}
      >
        {isExpanded ? 'Show less' : `+${hiddenCount} more`}
      </button>
    );
  };

  const overdueVisible = expanded.overdue
    ? overdue
    : overdue.slice(0, SECTION_PREVIEW_LIMITS.overdue);
  const highPriorityVisible = expanded.highPriority
    ? highPriority
    : highPriority.slice(0, SECTION_PREVIEW_LIMITS.highPriority);
  const upcomingVisible = expanded.upcoming
    ? upcoming
    : upcoming.slice(0, SECTION_PREVIEW_LIMITS.upcoming);
  const laterVisible = expanded.later
    ? later
    : later.slice(0, SECTION_PREVIEW_LIMITS.later);
  const unscheduledVisible = expanded.unscheduled
    ? unscheduled
    : unscheduled.slice(0, SECTION_PREVIEW_LIMITS.unscheduled);

  return (
    <aside className="ls-deadlines-rail" aria-label="Upcoming Deadlines Panel">
      <Card variant="elevated" padding="lg">
        <CardHeader
          title="Deadlines Radar"
          subtitle="Click any dated item to jump to its calendar day"
          action={<CalendarClock size={18} style={{ color: 'var(--color-forest)' }} />}
        />

        {loading ? (
          <SkeletonList rows={4} />
        ) : statusFilter === 'COMPLETED' ? (
          <EmptyState
            icon={<CheckCircle2 size={22} />}
            title="Completed tasks excluded"
            description="Completed tasks are excluded from Deadlines Radar because deadline tracking covers active items only. Switch the status filter to inspect active deadlines, or view completed items directly on the calendar."
          />
        ) : !hasAny ? (
          <EmptyState
            icon={<Inbox size={22} />}
            title="All caught up"
            description="You have no active overdue, upcoming, later, or unscheduled deadlines matching these filters."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* 1. Overdue Deadlines */}
            {overdue.length > 0 ? (
              <div>
                <div className="ls-deadline-group-label" style={{ color: '#a33e36' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <AlertCircle size={13} aria-hidden="true" />
                    Overdue
                  </span>
                  <Badge variant="danger" size="sm">
                    <span className="tabular-nums">{overdue.length}</span>
                  </Badge>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {overdueVisible.map((task) => {
                    const due = getDueStatus(task.dueDate, task.status);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        className="ls-deadline-nav-item ls-deadline-nav-item--overdue"
                        onClick={() => onNavigateToDate(task.dueDate, task)}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.84375rem', color: '#8f3029' }}>
                            {task.title}
                          </div>
                          <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <Badge variant="danger" size="sm">
                              {due.label}
                            </Badge>
                            <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                              {getPriorityLabel(task.priority)}
                            </Badge>
                          </div>
                        </div>
                        <ChevronRight size={15} style={{ color: '#a33e36', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                      </button>
                    );
                  })}
                  {renderToggle('overdue', overdue.length, SECTION_PREVIEW_LIMITS.overdue)}
                </div>
              </div>
            ) : null}

            {/* 2. High-Priority Deadlines (non-overdue) */}
            {highPriority.length > 0 ? (
              <div>
                <div className="ls-deadline-group-label">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--color-forest-deep)' }}>
                    <Flame size={13} style={{ color: 'var(--color-danger)' }} aria-hidden="true" />
                    High-Priority Deadlines
                  </span>
                  <Badge variant="champagne" size="sm">
                    <span className="tabular-nums">{highPriority.length}</span>
                  </Badge>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {highPriorityVisible.map((task) => {
                    const due = getDueStatus(task.dueDate, task.status);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        className="ls-deadline-nav-item"
                        onClick={() => onNavigateToDate(task.dueDate, task)}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.84375rem', color: 'var(--color-forest-deep)' }}>
                            {task.title}
                          </div>
                          <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <Badge variant={getDueBadgeVariant(due.urgency)} size="sm">
                              {due.label}
                            </Badge>
                            <span style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)' }}>
                              {formatShortDate(task.dueDate)}
                            </span>
                          </div>
                        </div>
                        <ChevronRight size={15} style={{ color: 'var(--color-text-secondary)', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                      </button>
                    );
                  })}
                  {renderToggle('highPriority', highPriority.length, SECTION_PREVIEW_LIMITS.highPriority)}
                </div>
              </div>
            ) : null}

            {/* 3. Upcoming (Next 7 Days, Medium/Low) */}
            {upcoming.length > 0 ? (
              <div>
                <div className="ls-deadline-group-label">
                  <span>Upcoming (Next 7 Days)</span>
                  <Badge variant="forest" size="sm">
                    <span className="tabular-nums">{upcoming.length}</span>
                  </Badge>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {upcomingVisible.map((task) => {
                    const due = getDueStatus(task.dueDate, task.status);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        className="ls-deadline-nav-item"
                        onClick={() => onNavigateToDate(task.dueDate, task)}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.84375rem', color: 'var(--color-text-primary)' }}>
                            {task.title}
                          </div>
                          <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <Badge variant={getDueBadgeVariant(due.urgency)} size="sm">
                              {due.label}
                            </Badge>
                            <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                              {getPriorityLabel(task.priority)}
                            </Badge>
                          </div>
                        </div>
                        <ChevronRight size={15} style={{ color: 'var(--color-text-secondary)', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                      </button>
                    );
                  })}
                  {renderToggle('upcoming', upcoming.length, SECTION_PREVIEW_LIMITS.upcoming)}
                </div>
              </div>
            ) : null}

            {/* 4. Later Deadlines (8+ Days, Medium/Low) */}
            {later.length > 0 ? (
              <div>
                <div className="ls-deadline-group-label">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <CalendarRange size={13} aria-hidden="true" />
                    Later Deadlines (8+ Days)
                  </span>
                  <Badge variant="sage" size="sm">
                    <span className="tabular-nums">{later.length}</span>
                  </Badge>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {laterVisible.map((task) => {
                    const due = getDueStatus(task.dueDate, task.status);
                    return (
                      <button
                        key={task.id}
                        type="button"
                        className="ls-deadline-nav-item"
                        onClick={() => onNavigateToDate(task.dueDate, task)}
                      >
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.84375rem', color: 'var(--color-text-primary)' }}>
                            {task.title}
                          </div>
                          <div style={{ marginTop: 4, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            <Badge variant={getDueBadgeVariant(due.urgency)} size="sm">
                              {due.label}
                            </Badge>
                            <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                              {getPriorityLabel(task.priority)}
                            </Badge>
                          </div>
                        </div>
                        <ChevronRight size={15} style={{ color: 'var(--color-text-secondary)', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                      </button>
                    );
                  })}
                  {renderToggle('later', later.length, SECTION_PREVIEW_LIMITS.later)}
                </div>
              </div>
            ) : null}

            {/* 5. Unscheduled Tasks (No Due Date) */}
            {unscheduled.length > 0 ? (
              <div>
                <div className="ls-deadline-group-label">
                  <span>Unscheduled (No Due Date)</span>
                  <Badge variant="neutral" size="sm">
                    <span className="tabular-nums">{unscheduled.length}</span>
                  </Badge>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginBottom: 8 }}>
                  Click a task below to inspect or assign a due date.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {unscheduledVisible.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      className="ls-deadline-nav-item"
                      onClick={() => onSelectTask(task)}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{task.title}</div>
                        <div style={{ marginTop: 3 }}>
                          <Badge variant={getPriorityBadgeVariant(task.priority)} size="sm">
                            {getPriorityLabel(task.priority)}
                          </Badge>
                        </div>
                      </div>
                      <ChevronRight size={15} style={{ color: 'var(--color-text-secondary)', flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                    </button>
                  ))}
                  {renderToggle('unscheduled', unscheduled.length, SECTION_PREVIEW_LIMITS.unscheduled)}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </Card>
    </aside>
  );
}
