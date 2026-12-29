import { formatDateKey, parseLocalDate } from './dateUtils';
import { computeTaskUrgencyScore, PRIORITY_WEIGHT } from './taskUtils';

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Normalizes a Date to local midnight (00:00:00.000).
 */
export function startOfLocalDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Returns true if two Dates or YYYY-MM-DD strings represent the same local calendar day.
 */
export function isSameDay(a, b) {
  const keyA = formatDateKey(a);
  const keyB = formatDateKey(b);
  return Boolean(keyA && keyB && keyA === keyB);
}

/**
 * Returns a new local Date shifted by deltaDays without mutating the input.
 */
export function addDays(date, deltaDays) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + deltaDays);
}

/**
 * Returns a new local Date shifted by deltaMonths, clamping day-of-month to avoid
 * JavaScript's end-of-month overflow (e.g., Jan 31 + 1 month -> Feb 28/29, not Mar 3).
 */
export function addMonths(date, deltaMonths) {
  const targetMonthIndex = date.getMonth() + deltaMonths;
  const firstOfTarget = new Date(date.getFullYear(), targetMonthIndex, 1);
  const daysInTargetMonth = new Date(
    firstOfTarget.getFullYear(),
    firstOfTarget.getMonth() + 1,
    0
  ).getDate();
  const clampedDay = Math.min(date.getDate(), daysInTargetMonth);
  return new Date(firstOfTarget.getFullYear(), firstOfTarget.getMonth(), clampedDay);
}

/**
 * Returns the Sunday starting the local week containing the given date.
 */
export function getStartOfWeek(date) {
  const normalized = startOfLocalDay(date);
  return addDays(normalized, -normalized.getDay());
}

/**
 * Generates the 7 local Dates (Sun–Sat) for the week containing anchorDate.
 */
export function getWeekDays(anchorDate) {
  const weekStart = getStartOfWeek(anchorDate);
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(weekStart, index);
    return {
      date,
      dateKey: formatDateKey(date),
      isCurrentMonth: date.getMonth() === anchorDate.getMonth(),
    };
  });
}

/**
 * Generates a complete 6-week (42-day) Sun–Sat grid for the month of anchorDate,
 * preserving smooth December/January and leap-year February boundaries.
 */
export function getMonthGridDays(anchorDate) {
  const year = anchorDate.getFullYear();
  const month = anchorDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const gridStart = getStartOfWeek(firstOfMonth);

  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(gridStart, index);
    return {
      date,
      dateKey: formatDateKey(date),
      isCurrentMonth: date.getMonth() === month && date.getFullYear() === year,
    };
  });
}

/**
 * Formats the main period heading for Month, Week, or Day views.
 */
export function formatCalendarPeriodLabel(viewMode, anchorDate) {
  if (viewMode === 'day') {
    return anchorDate.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  if (viewMode === 'week') {
    const week = getWeekDays(anchorDate);
    const start = week[0].date;
    const end = week[6].date;

    if (start.getFullYear() !== end.getFullYear()) {
      const startStr = start.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const endStr = end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${startStr} – ${endStr}`;
    }

    if (start.getMonth() !== end.getMonth()) {
      const startStr = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const endStr = end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${startStr} – ${endStr}`;
    }

    const monthName = start.toLocaleDateString('en-US', { month: 'long' });
    return `${monthName} ${start.getDate()}–${end.getDate()}, ${start.getFullYear()}`;
  }

  return anchorDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Groups tasks by their local YYYY-MM-DD dueDate key, sorted within each day
 * so active/overdue/high-priority items surface above completed tasks.
 */
export function groupTasksByDateKey(tasks = []) {
  const byDate = new Map();
  const unscheduled = [];

  tasks.forEach((task) => {
    const key = formatDateKey(task.dueDate);
    if (!key) {
      unscheduled.push(task);
      return;
    }
    if (!byDate.has(key)) {
      byDate.set(key, []);
    }
    byDate.get(key).push(task);
  });

  byDate.forEach((dayTasks) => {
    dayTasks.sort((a, b) => {
      const aDone = a.status === 'COMPLETED' ? 1 : 0;
      const bDone = b.status === 'COMPLETED' ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      const scoreDiff = computeTaskUrgencyScore(b) - computeTaskUrgencyScore(a);
      if (scoreDiff !== 0) return scoreDiff;
      return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
    });
  });

  unscheduled.sort(
    (a, b) => (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
  );

  return { byDate, unscheduled };
}

/**
 * Computes summary statistics for the currently visible date range (Month, Week, or Day).
 */
export function getPeriodStats(viewMode, anchorDate, tasksByDate, today = startOfLocalDay()) {
  let keys;
  if (viewMode === 'day') {
    keys = [formatDateKey(anchorDate)];
  } else if (viewMode === 'week') {
    keys = getWeekDays(anchorDate).map((d) => d.dateKey);
  } else {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    keys = Array.from({ length: daysInMonth }, (_, i) =>
      formatDateKey(new Date(year, month, i + 1))
    );
  }

  let total = 0;
  let completed = 0;
  let overdue = 0;
  let highPriority = 0;

  keys.forEach((key) => {
    const dayTasks = tasksByDate.get(key) || [];
    dayTasks.forEach((task) => {
      total += 1;
      if (task.status === 'COMPLETED') {
        completed += 1;
      } else {
        if (task.priority === 'HIGH') highPriority += 1;
        const parsed = parseLocalDate(task.dueDate);
        if (parsed && parsed < today) {
          overdue += 1;
        }
      }
    });
  });

  return {
    total,
    active: total - completed,
    completed,
    overdue,
    highPriority,
  };
}

/**
 * Partitions active (non-completed) tasks into disjoint Deadlines Radar buckets
 * relative to local today without dropping or duplicating any eligible task:
 * - overdue: dueDate before today
 * - highPriority: non-overdue HIGH-priority tasks
 * - upcoming: non-overdue MEDIUM/LOW tasks due within the next 7 days (inclusive)
 * - later: non-overdue MEDIUM/LOW tasks due 8+ days from today
 * - unscheduled: active tasks without a valid dueDate
 */
export function getUpcomingDeadlineBuckets(tasks = [], today = startOfLocalDay()) {
  const todayMidnight = startOfLocalDay(today);
  const todayTime = todayMidnight.getTime();
  // Upcoming Deadlines consistently covers the next 7 days (today through today + 7 days inclusive).
  const sevenDayCutoff = addDays(todayMidnight, 7).getTime();

  const overdue = [];
  const highPriority = [];
  const upcoming = [];
  const later = [];
  const unscheduled = [];

  tasks.forEach((task) => {
    if (!task || task.status === 'COMPLETED') return;

    const due = parseLocalDate(task.dueDate);
    if (!due) {
      unscheduled.push(task);
      return;
    }

    const dueTime = due.getTime();
    if (dueTime < todayTime) {
      overdue.push(task);
      return;
    }

    if (task.priority === 'HIGH') {
      highPriority.push(task);
      return;
    }

    if (dueTime <= sevenDayCutoff) {
      upcoming.push(task);
      return;
    }

    later.push(task);
  });

  const sortByDueAsc = (a, b) => {
    const da = parseLocalDate(a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const db = parseLocalDate(b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    if (da !== db) return da - db;
    return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
  };

  overdue.sort(sortByDueAsc);
  highPriority.sort(sortByDueAsc);
  upcoming.sort(sortByDueAsc);
  later.sort(sortByDueAsc);
  unscheduled.sort(
    (a, b) => (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0)
  );

  return {
    overdue,
    highPriority,
    upcoming,
    later,
    unscheduled,
  };
}
