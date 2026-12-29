import { getDueStatus, parseLocalDate } from './dateUtils';

export const TASK_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

export const TASK_PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

export const PRIORITY_WEIGHT = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export function getStatusLabel(status) {
  return TASK_STATUS_OPTIONS.find((item) => item.value === status)?.label || status;
}

export function getStatusBadgeVariant(status) {
  if (status === 'COMPLETED') return 'success';
  if (status === 'IN_PROGRESS') return 'champagne';
  return 'neutral';
}

export function getPriorityLabel(priority) {
  return TASK_PRIORITY_OPTIONS.find((item) => item.value === priority)?.label || priority;
}

export function getPriorityBadgeVariant(priority) {
  if (priority === 'HIGH') return 'danger';
  if (priority === 'MEDIUM') return 'champagne';
  return 'sage';
}

export function getDueBadgeVariant(urgency) {
  if (urgency === 'overdue') return 'danger';
  if (urgency === 'today') return 'warning';
  if (urgency === 'soon') return 'champagne';
  if (urgency === 'upcoming') return 'forest';
  if (urgency === 'done') return 'success';
  return 'neutral';
}

/**
 * Matches backend TaskService overdue definition: dueDate before today and status not COMPLETED.
 */
export function isTaskOverdue(task) {
  if (!task || task.status === 'COMPLETED' || !task.dueDate) return false;
  return getDueStatus(task.dueDate, task.status).urgency === 'overdue';
}

/**
 * Computes an urgency score combining priority, due date proximity, and progress state.
 */
export function computeTaskUrgencyScore(task) {
  const due = getDueStatus(task.dueDate, task.status);
  let score = (PRIORITY_WEIGHT[task.priority] || 1) * 10;
  if (due.urgency === 'overdue') score += 40;
  else if (due.urgency === 'today') score += 30;
  else if (due.urgency === 'soon') score += 18;
  if (task.status === 'IN_PROGRESS') score += 5;
  return score;
}

/**
 * Summarizes task counts from an array of TaskResponse objects.
 */
export function summarizeTasks(tasks = []) {
  return tasks.reduce(
    (acc, task) => {
      acc.total += 1;
      if (task.status === 'PENDING') acc.pending += 1;
      else if (task.status === 'IN_PROGRESS') acc.inProgress += 1;
      else if (task.status === 'COMPLETED') acc.completed += 1;

      if (isTaskOverdue(task)) acc.overdue += 1;
      return acc;
    },
    { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 }
  );
}

/**
 * Filters and sorts tasks based on search query, status, priority, overdue flag, and sort key.
 */
export function filterAndSortTasks(
  tasks = [],
  { search = '', status = 'ALL', priority = 'ALL', overdueOnly = false, sortBy = 'smart' } = {}
) {
  const normalizedQuery = search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (normalizedQuery) {
      const hay = `${task.title || ''} ${task.description || ''}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }

    if (status === 'OVERDUE') {
      if (!isTaskOverdue(task)) return false;
    } else if (status !== 'ALL' && task.status !== status) {
      return false;
    }

    if (priority !== 'ALL' && task.priority !== priority) {
      return false;
    }

    if (overdueOnly && !isTaskOverdue(task)) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'dueDateAsc') {
      const da = parseLocalDate(a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const db = parseLocalDate(b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      if (da !== db) return da - db;
      return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
    }

    if (sortBy === 'dueDateDesc') {
      const da = parseLocalDate(a.dueDate)?.getTime() ?? 0;
      const db = parseLocalDate(b.dueDate)?.getTime() ?? 0;
      if (da !== db) return db - da;
      return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
    }

    if (sortBy === 'priorityDesc') {
      const pDiff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      if (pDiff !== 0) return pDiff;
      const da = parseLocalDate(a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const db = parseLocalDate(b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return da - db;
    }

    if (sortBy === 'createdDesc') {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }

    if (sortBy === 'titleAsc') {
      return (a.title || '').localeCompare(b.title || '');
    }

    // Default 'smart': incomplete tasks first ranked by urgency, then completed tasks
    const aDone = a.status === 'COMPLETED' ? 1 : 0;
    const bDone = b.status === 'COMPLETED' ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    const urgencyDiff = computeTaskUrgencyScore(b) - computeTaskUrgencyScore(a);
    if (urgencyDiff !== 0) return urgencyDiff;
    const da = parseLocalDate(a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const db = parseLocalDate(b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    return da - db;
  });

  return sorted;
}
