import { Plus } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { getWeekDays, isSameDay, startOfLocalDay } from '../../utils/calendarUtils';
import { CalendarTaskEvent } from './CalendarTaskEvent';

/**
 * 7-day weekly deadline board displaying tasks grouped by their due date
 * without fabricating artificial hourly time blocks.
 */
export function CalendarWeekView({
  anchorDate,
  selectedDate,
  tasksByDate,
  onSelectDate,
  onInspectDay,
  onCreateOnDate,
  onSelectTask,
}) {
  const isDesktopSevenCol = useMediaQuery('(min-width: 1181px)');
  const today = startOfLocalDay();
  const weekDays = getWeekDays(anchorDate);

  return (
    <div className="ls-week-grid" role="region" aria-label="Weekly task calendar">
      {weekDays.map((day) => {
        const dayTasks = tasksByDate.get(day.dateKey) || [];
        const isToday = isSameDay(day.date, today);
        const isSelected = isSameDay(day.date, selectedDate);
        const weekdayShort = day.date.toLocaleDateString('en-US', { weekday: 'short' });
        const monthDay = day.date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        const fullDateLabel = day.date.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });
        const taskCountLabel =
          dayTasks.length === 1 ? '1 task' : `${dayTasks.length} tasks`;

        return (
          <div
            key={day.dateKey}
            className={`ls-week-col ${isToday ? 'ls-week-col--today' : ''}`.trim()}
            style={isSelected && !isToday ? { boxShadow: 'inset 0 0 0 2px var(--color-forest)' } : undefined}
          >
            <div className="ls-week-col-head">
              <button
                type="button"
                className="ls-week-day-btn"
                onClick={() => onInspectDay(day.date)}
                title={`Open Day view for ${day.dateKey}`}
                aria-label={`Open day view for ${fullDateLabel}, ${taskCountLabel}`}
              >
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: isToday ? 'var(--color-champagne)' : 'var(--color-text-secondary)',
                  }}
                >
                  {weekdayShort}
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{monthDay}</div>
              </button>

              <button
                type="button"
                className="ls-icon-btn ls-week-head-add-btn"
                style={{
                  width: 26,
                  height: 26,
                  background: isToday ? 'rgba(232,215,181,0.16)' : undefined,
                  color: isToday ? 'var(--color-champagne)' : undefined,
                  borderColor: isToday ? 'rgba(232,215,181,0.3)' : undefined,
                }}
                onClick={() => {
                  onSelectDate(day.date);
                  onCreateOnDate(day.dateKey);
                }}
                aria-label={`Add task due on ${fullDateLabel}`}
                title={`Add task due ${day.dateKey}`}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>

            <div
              className="ls-week-col-body"
              onClick={(event) => {
                if (event.target !== event.currentTarget) return;
                onSelectDate(day.date);
                onCreateOnDate(day.dateKey);
              }}
            >
              {dayTasks.length === 0 ? (
                <button
                  type="button"
                  className="ls-week-empty-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectDate(day.date);
                    onCreateOnDate(day.dateKey);
                  }}
                  aria-label={`Add task due on ${fullDateLabel}`}
                >
                  Add deadline
                </button>
              ) : (
                <>
                  {dayTasks.map((task) => (
                    <CalendarTaskEvent
                      key={task.id}
                      task={task}
                      priorityBadgeMode={isDesktopSevenCol ? 'compact' : 'full'}
                      onSelect={onSelectTask}
                    />
                  ))}
                  <button
                    type="button"
                    className="ls-week-add-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelectDate(day.date);
                      onCreateOnDate(day.dateKey);
                    }}
                    aria-label={`Add another task due on ${fullDateLabel}`}
                  >
                    <Plus size={12} aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
