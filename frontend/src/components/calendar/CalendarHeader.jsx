import { Calendar, CalendarDays, CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Tabs } from '../common';
import { formatCalendarPeriodLabel } from '../../utils/calendarUtils';

const VIEW_TABS = [
  { id: 'month', label: 'Month', icon: <CalendarDays size={14} /> },
  { id: 'week', label: 'Week', icon: <CalendarRange size={14} /> },
  { id: 'day', label: 'Day', icon: <Calendar size={14} /> },
];

/**
 * Calendar navigation header with Previous / Today / Next controls,
 * dynamic period title, and Month / Week / Day view switcher.
 */
export function CalendarHeader({
  viewMode,
  onViewModeChange,
  anchorDate,
  onPrev,
  onNext,
  onToday,
}) {
  const periodLabel = formatCalendarPeriodLabel(viewMode, anchorDate);

  return (
    <div className="ls-cal-header">
      <div className="ls-cal-nav-group">
        <div className="ls-cal-nav-arrows" role="group" aria-label="Navigate calendar period">
          <button
            type="button"
            className="ls-icon-btn"
            style={{ border: 'none', background: 'transparent' }}
            onClick={onPrev}
            aria-label={`Previous ${viewMode}`}
            title={`Previous ${viewMode}`}
          >
            <ChevronLeft size={17} />
          </button>
          <Button variant="ghost" size="sm" onClick={onToday}>
            Today
          </Button>
          <button
            type="button"
            className="ls-icon-btn"
            style={{ border: 'none', background: 'transparent' }}
            onClick={onNext}
            aria-label={`Next ${viewMode}`}
            title={`Next ${viewMode}`}
          >
            <ChevronRight size={17} />
          </button>
        </div>

        <h2 className="ls-cal-period-title">{periodLabel}</h2>
      </div>

      <Tabs
        tabs={VIEW_TABS}
        activeTab={viewMode}
        onChange={onViewModeChange}
      />
    </div>
  );
}
