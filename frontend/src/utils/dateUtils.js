/**
 * Parses a YYYY-MM-DD date string in local time to prevent UTC timezone shifts.
 */
export function parseLocalDate(dateString) {
  if (!dateString) return null;
  const parts = String(dateString).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

/**
 * Formats a local Date (or valid YYYY-MM-DD string) as YYYY-MM-DD without UTC conversion.
 */
export function formatDateKey(input) {
  if (!input) return '';
  let date = input;
  if (typeof input === 'string') {
    date = parseLocalDate(input);
  }
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTimeGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatFullDate(now = new Date()) {
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateString) {
  const date = parseLocalDate(dateString);
  if (!date) return 'No due date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Evaluates due-date urgency relative to today for a task.
 */
export function getDueStatus(dueDateStr, status) {
  if (status === 'COMPLETED') {
    return { label: 'Completed', urgency: 'done', daysDiff: null };
  }
  const due = parseLocalDate(dueDateStr);
  if (!due) {
    return { label: 'No deadline', urgency: 'none', daysDiff: null };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysDiff = Math.round((due - today) / (1000 * 60 * 60 * 24));

  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return {
      label: overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`,
      urgency: 'overdue',
      daysDiff,
    };
  }
  if (daysDiff === 0) return { label: 'Due today', urgency: 'today', daysDiff: 0 };
  if (daysDiff === 1) return { label: 'Due tomorrow', urgency: 'soon', daysDiff: 1 };
  if (daysDiff <= 7) return { label: `In ${daysDiff} days`, urgency: 'soon', daysDiff };

  return { label: formatShortDate(dueDateStr), urgency: 'upcoming', daysDiff };
}

export function formatRelativeDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
