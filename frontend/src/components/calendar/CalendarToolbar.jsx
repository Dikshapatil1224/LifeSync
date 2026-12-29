/**
 * Displays live task summary pills for the active Month/Week/Day period
 * alongside the priority and completion visual legend.
 */
export function CalendarToolbar({ periodStats, viewMode }) {
  const periodWord =
    viewMode === 'day' ? 'this day' : viewMode === 'week' ? 'this week' : 'this month';

  return (
    <div className="ls-cal-toolbar" aria-label="Calendar summary and legend">
      <div className="ls-cal-stats-pills">
        <span className="ls-cal-stat-pill">
          <span>Due {periodWord}:</span>
          <strong className="tabular-nums">{periodStats.total}</strong>
        </span>
        <span className="ls-cal-stat-pill">
          <span>Active:</span>
          <strong className="tabular-nums">{periodStats.active}</strong>
        </span>
        <span className="ls-cal-stat-pill">
          <span>Completed:</span>
          <strong className="tabular-nums">{periodStats.completed}</strong>
        </span>
        {periodStats.overdue > 0 ? (
          <span className="ls-cal-stat-pill ls-cal-stat-pill--danger">
            <span>Overdue:</span>
            <strong className="tabular-nums">{periodStats.overdue}</strong>
          </span>
        ) : null}
      </div>

      <div className="ls-cal-legend" aria-label="Priority and status color legend">
        <span className="ls-cal-legend-item">
          <span className="ls-cal-dot ls-cal-dot--high" aria-hidden="true" />
          <span>High / Overdue</span>
        </span>
        <span className="ls-cal-legend-item">
          <span className="ls-cal-dot ls-cal-dot--medium" aria-hidden="true" />
          <span>Medium Priority</span>
        </span>
        <span className="ls-cal-legend-item">
          <span className="ls-cal-dot ls-cal-dot--low" aria-hidden="true" />
          <span>Low Priority</span>
        </span>
        <span className="ls-cal-legend-item">
          <span className="ls-cal-dot ls-cal-dot--done" aria-hidden="true" />
          <span>Completed</span>
        </span>
      </div>
    </div>
  );
}
