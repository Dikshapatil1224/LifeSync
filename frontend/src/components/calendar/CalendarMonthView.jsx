import { Plus } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { formatDateKey } from '../../utils/dateUtils';
import { getMonthGridDays, isSameDay, startOfLocalDay, WEEKDAY_LABELS } from '../../utils/calendarUtils';
import { isTaskOverdue } from '../../utils/taskUtils';
import { Button, EmptyState } from '../common';
import { CalendarTaskEvent } from './CalendarTaskEvent';

const MAX_VISIBLE_MONTH_TASKS = 3;

/**
 * Interactive 6x7 Month calendar grid showing task deadline pills on desktop
 * and compact priority dots + selected-day agenda below on mobile viewports.
 */
export function CalendarMonthView({
  anchorDate,
  selectedDate,
  tasksByDate,
  onSelectDate,
  onInspectDay,
  onCreateOnDate,
  onSelectTask,
}) {
  const isMobile = useMediaQuery('(max-width: 720px)');
  const today = startOfLocalDay();
  const gridDays = getMonthGridDays(anchorDate);

  const selectedKey = formatDateKey(selectedDate);
  const selectedTasks = tasksByDate.get(selectedKey) || [];
  const selectedLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div>
      <div className="ls-month-weekdays" role="row">
        {WEEKDAY_LABELS.map((dayName) => (
          <div className="ls-month-weekday" key={dayName} role="columnheader">
            {isMobile ? dayName.slice(0, 1) : dayName}
          </div>
        ))}
      </div>

      <div className="ls-month-grid" role="grid" aria-label="Monthly task calendar">
        {gridDays.map((cell) => {
          const dayTasks = tasksByDate.get(cell.dateKey) || [];
          const isToday = isSameDay(cell.date, today);
          const isSelected = isSameDay(cell.date, selectedDate);
          const visibleTasks = dayTasks.slice(0, MAX_VISIBLE_MONTH_TASKS);
          const overflowCount = Math.max(0, dayTasks.length - MAX_VISIBLE_MONTH_TASKS);

          const cellClasses = [
            'ls-month-cell',
            !cell.isCurrentMonth ? 'ls-month-cell--outside' : '',
            isToday ? 'ls-month-cell--today' : '',
            isSelected ? 'ls-month-cell--selected' : '',
          ]
            .filter(Boolean)
            .join(' ');

          const fullDateLabel = cell.date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          });
          const taskCountLabel =
            dayTasks.length === 1 ? '1 task due' : `${dayTasks.length} tasks due`;
          const cellActionHint = isMobile
            ? 'Press Enter to select this date.'
            : 'Press Enter to add a task on this date.';

          return (
            <div
              key={cell.dateKey}
              role="gridcell"
              tabIndex={0}
              aria-selected={isSelected}
              aria-label={`${fullDateLabel}, ${taskCountLabel}. ${cellActionHint}`}
              className={cellClasses}
              onClick={() => {
                onSelectDate(cell.date);
                if (!isMobile) {
                  onCreateOnDate(cell.dateKey);
                }
              }}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectDate(cell.date);
                  if (!isMobile) {
                    onCreateOnDate(cell.dateKey);
                  }
                }
              }}
            >
              <div className="ls-month-cell-top">
                <button
                  type="button"
                  className={`ls-month-day-btn ${isToday ? 'ls-month-day-btn--today' : ''}`.trim()}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectDate(cell.date);
                    if (!isMobile) {
                      onInspectDay(cell.date);
                    }
                  }}
                  title={
                    isMobile
                      ? `Select ${cell.dateKey}`
                      : `View tasks due on ${cell.dateKey}`
                  }
                  aria-label={`${cell.date.toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}${dayTasks.length ? `, ${dayTasks.length} tasks` : ''}`}
                >
                  {cell.date.getDate()}
                </button>

                <button
                  type="button"
                  className="ls-month-add-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectDate(cell.date);
                    onCreateOnDate(cell.dateKey);
                  }}
                  aria-label={`Add task due on ${cell.dateKey}`}
                  title={`Add task due ${cell.dateKey}`}
                >
                  <Plus size={14} />
                </button>
              </div>

              {/* Desktop / Tablet Task Pills */}
              <div className="ls-month-events">
                {visibleTasks.map((task) => (
                  <CalendarTaskEvent
                    key={task.id}
                    task={task}
                    onSelect={onSelectTask}
                  />
                ))}

                {overflowCount > 0 ? (
                  <button
                    type="button"
                    className="ls-month-more-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      onInspectDay(cell.date);
                    }}
                  >
                    +{overflowCount} more
                  </button>
                ) : null}
              </div>

              {/* Mobile Compact Indicator Dots */}
              {dayTasks.length > 0 ? (
                <div className="ls-month-mobile-dots" aria-hidden="true">
                  {dayTasks.slice(0, 4).map((task) => {
                    const overdue = isTaskOverdue(task);
                    const cls =
                      task.status === 'COMPLETED'
                        ? 'ls-cal-dot--done'
                        : overdue || task.priority === 'HIGH'
                          ? 'ls-cal-dot--high'
                          : task.priority === 'MEDIUM'
                            ? 'ls-cal-dot--medium'
                            : 'ls-cal-dot--low';
                    return <span key={task.id} className={`ls-cal-dot ${cls}`} />;
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Mobile Selected Day Agenda */}
      <div className="ls-month-mobile-agenda">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong style={{ fontSize: '0.9375rem', color: 'var(--color-forest-deep)' }}>
              {selectedLabel}
            </strong>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              {selectedTasks.length} {selectedTasks.length === 1 ? 'task due' : 'tasks due'}
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus size={14} />}
            onClick={() => onCreateOnDate(selectedKey)}
          >
            Add Task
          </Button>
        </div>

        {selectedTasks.length === 0 ? (
          <EmptyState
            title="No tasks due on this date"
            description="Tap Add Task above to schedule a deadline for this day."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {selectedTasks.map((task) => (
              <CalendarTaskEvent
                key={task.id}
                task={task}
                showPriorityBadge
                onSelect={onSelectTask}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
