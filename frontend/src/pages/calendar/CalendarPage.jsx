import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Plus, RefreshCw } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  ErrorState,
  Skeleton,
} from '../../components/common';
import {
  CalendarDayView,
  CalendarFilterBar,
  CalendarHeader,
  CalendarMonthView,
  CalendarToolbar,
  CalendarWeekView,
  UpcomingDeadlinesPanel,
} from '../../components/calendar';
import { PageHeader } from '../../components/layout/PageHeader';
import { TaskDetailModal, TaskFormModal } from '../../components/tasks';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../services/apiClient';
import { deleteTask, getTasks, updateTaskStatus } from '../../services/taskService';
import {
  addDays,
  addMonths,
  getPeriodStats,
  groupTasksByDateKey,
  startOfLocalDay,
} from '../../utils/calendarUtils';
import { formatDateKey, formatShortDate, parseLocalDate } from '../../utils/dateUtils';
import {
  filterAndSortTasks,
  getStatusLabel,
} from '../../utils/taskUtils';

/**
 * Phase 7 Calendar & Deadline Management workspace backed exclusively by live /api/tasks data.
 * Features Month, Week, and Day views, timezone-safe local date mapping, quick date-prefilled
 * task creation, task detail inspection/editing, status transitions, and Deadlines Radar.
 */
export function CalendarPage() {
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [viewMode, setViewMode] = useState('month');
  const [anchorDate, setAnchorDate] = useState(() => startOfLocalDay());
  const [selectedDate, setSelectedDate] = useState(() => startOfLocalDay());

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultDueDate, setDefaultDueDate] = useState('');
  const [detailTask, setDetailTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTasks = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage('');

    try {
      const data = await getTasks({ force: true });
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Unable to load calendar deadlines right now.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getTasks()
      .then((data) => {
        if (active) {
          setTasks(Array.isArray(data) ? data : []);
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(extractApiError(error, 'Unable to load calendar deadlines right now.'));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        search,
        status: statusFilter,
        priority: priorityFilter,
        sortBy: 'smart',
      }),
    [tasks, search, statusFilter, priorityFilter]
  );

  const { byDate: tasksByDate } = useMemo(
    () => groupTasksByDateKey(filteredTasks),
    [filteredTasks]
  );

  const periodStats = useMemo(
    () => getPeriodStats(viewMode, anchorDate, tasksByDate),
    [viewMode, anchorDate, tasksByDate]
  );

  const hasActiveFilters = Boolean(
    search.trim() || statusFilter !== 'ALL' || priorityFilter !== 'ALL'
  );

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
  };

  const handlePrevPeriod = () => {
    if (viewMode === 'day') {
      const next = addDays(anchorDate, -1);
      setAnchorDate(next);
      setSelectedDate(next);
      return;
    }
    if (viewMode === 'week') {
      setAnchorDate(addDays(anchorDate, -7));
      return;
    }
    setAnchorDate(addMonths(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1), -1));
  };

  const handleNextPeriod = () => {
    if (viewMode === 'day') {
      const next = addDays(anchorDate, 1);
      setAnchorDate(next);
      setSelectedDate(next);
      return;
    }
    if (viewMode === 'week') {
      setAnchorDate(addDays(anchorDate, 7));
      return;
    }
    setAnchorDate(addMonths(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1), 1));
  };

  const handleToday = () => {
    const today = startOfLocalDay();
    setAnchorDate(today);
    setSelectedDate(today);
  };

  const handleViewModeChange = (nextMode) => {
    setViewMode(nextMode);
    if (nextMode === 'day') {
      setAnchorDate(selectedDate);
    }
  };

  const handleInspectDay = (date) => {
    setSelectedDate(date);
    setAnchorDate(date);
    setViewMode('day');
  };

  const handleNavigateToDate = (dueDateStr) => {
    const parsed = parseLocalDate(dueDateStr);
    if (!parsed) return;
    setAnchorDate(parsed);
    setSelectedDate(parsed);
    showToast({
      title: 'Calendar navigated',
      message: `Focused on ${formatShortDate(dueDateStr)}.`,
      variant: 'info',
      duration: 2400,
    });
  };

  const openCreateForDate = (dateKey = '') => {
    setEditingTask(null);
    setDefaultDueDate(dateKey || formatDateKey(selectedDate));
    setFormOpen(true);
  };

  const openEditModal = (task) => {
    setDetailTask(null);
    setEditingTask(task);
    setDefaultDueDate(task.dueDate || '');
    setFormOpen(true);
  };

  const handleTaskSaved = (savedTask) => {
    setTasks((prev) => {
      const exists = prev.some((item) => item.id === savedTask.id);
      if (exists) {
        return prev.map((item) => (item.id === savedTask.id ? savedTask : item));
      }
      return [savedTask, ...prev];
    });
    setDetailTask((prev) => (prev?.id === savedTask.id ? savedTask : prev));

    if (savedTask.dueDate) {
      const dueLocal = parseLocalDate(savedTask.dueDate);
      if (dueLocal) {
        setAnchorDate(dueLocal);
        setSelectedDate(dueLocal);
      }
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setUpdatingTaskId(taskId);
    try {
      const updated = await updateTaskStatus(taskId, nextStatus);
      setTasks((prev) => prev.map((item) => (item.id === taskId ? updated : item)));
      setDetailTask((prev) => (prev?.id === taskId ? updated : prev));
      showToast({
        title: 'Status updated',
        message: `"${updated.title}" marked as ${getStatusLabel(updated.status)}.`,
        variant: 'success',
      });
    } catch (error) {
      showToast({
        title: 'Update failed',
        message: extractApiError(error, 'Could not update task status.'),
        variant: 'error',
      });
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      setTasks((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDetailTask((prev) => (prev?.id === deleteTarget.id ? null : prev));
      showToast({
        title: 'Task deleted',
        message: `"${deleteTarget.title}" was removed from your workspace.`,
        variant: 'info',
      });
      setDeleteTarget(null);
    } catch (error) {
      showToast({
        title: 'Delete failed',
        message: extractApiError(error, 'Unable to delete this task.'),
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="ls-calendar-page">
      <PageHeader
        title="Calendar & Deadlines"
        subtitle="Plan around real task due dates across Monthly, Weekly, and Daily views synced with My Tasks and Dashboard."
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RefreshCw size={15} className={refreshing ? 'ls-spin' : ''} />}
              onClick={() => loadTasks({ silent: true })}
              disabled={loading || refreshing}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus size={16} />}
              onClick={() => openCreateForDate(formatDateKey(selectedDate))}
            >
              New Task
            </Button>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="Could not load calendar deadlines"
          description={errorMessage}
          onRetry={() => loadTasks()}
        />
      ) : (
        <>
          <CalendarHeader
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
            anchorDate={anchorDate}
            onPrev={handlePrevPeriod}
            onNext={handleNextPeriod}
            onToday={handleToday}
          />

          <CalendarFilterBar
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
            matchedCount={filteredTasks.length}
            totalCount={tasks.length}
          />

          <CalendarToolbar periodStats={periodStats} viewMode={viewMode} />

          <div className="ls-cal-workspace">
            <div className="ls-cal-canvas">
              {!loading && tasks.length > 0 && filteredTasks.length === 0 ? (
                <div className="ls-cal-filter-notice" role="status">
                  <div className="ls-cal-filter-notice-copy">
                    <CalendarDays size={16} aria-hidden="true" />
                    <span>
                      <strong>No tasks match your current filters.</strong>{' '}
                      Adjust or reset them to display deadlines on this calendar.
                    </span>
                  </div>
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    Reset Filters
                  </Button>
                </div>
              ) : null}

              {loading ? (
                <div style={{ padding: 20 }}>
                  <Skeleton height={440} radius="var(--radius-md)" />
                </div>
              ) : viewMode === 'month' ? (
                <CalendarMonthView
                  anchorDate={anchorDate}
                  selectedDate={selectedDate}
                  tasksByDate={tasksByDate}
                  onSelectDate={setSelectedDate}
                  onInspectDay={handleInspectDay}
                  onCreateOnDate={openCreateForDate}
                  onSelectTask={setDetailTask}
                />
              ) : viewMode === 'week' ? (
                <CalendarWeekView
                  anchorDate={anchorDate}
                  selectedDate={selectedDate}
                  tasksByDate={tasksByDate}
                  onSelectDate={setSelectedDate}
                  onInspectDay={handleInspectDay}
                  onCreateOnDate={openCreateForDate}
                  onSelectTask={setDetailTask}
                />
              ) : (
                <CalendarDayView
                  anchorDate={anchorDate}
                  tasksByDate={tasksByDate}
                  updatingTaskId={updatingTaskId}
                  onCreateOnDate={openCreateForDate}
                  onSelectTask={setDetailTask}
                  onEditTask={openEditModal}
                  onStatusChange={handleStatusChange}
                />
              )}
            </div>

            <UpcomingDeadlinesPanel
              tasks={filteredTasks}
              loading={loading}
              statusFilter={statusFilter}
              onNavigateToDate={handleNavigateToDate}
              onSelectTask={setDetailTask}
            />
          </div>
        </>
      )}

      <TaskFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={handleTaskSaved}
        initialTask={editingTask}
        defaultDueDate={defaultDueDate}
      />

      <TaskDetailModal
        task={detailTask}
        onClose={() => setDetailTask(null)}
        onEdit={openEditModal}
        onDelete={(task) => {
          setDetailTask(null);
          setDeleteTarget(task);
        }}
        onStatusChange={handleStatusChange}
        updating={Boolean(detailTask && updatingTaskId === detailTask.id)}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        loading={deleting}
      />
    </div>
  );
}
