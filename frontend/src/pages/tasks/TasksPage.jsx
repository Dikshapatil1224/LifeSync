import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckSquare, Plus, RefreshCw, SearchX } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  SkeletonList,
} from '../../components/common';
import { PageHeader } from '../../components/layout/PageHeader';
import {
  TaskDetailModal,
  TaskFilterBar,
  TaskFormModal,
  TaskKanbanBoard,
  TaskListView,
  TaskSummaryStrip,
} from '../../components/tasks';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../services/apiClient';
import { deleteTask, getTasks, updateTaskStatus } from '../../services/taskService';
import { filterAndSortTasks, getStatusLabel, summarizeTasks } from '../../utils/taskUtils';

/**
 * Full-featured My Tasks workspace backed by Spring Boot /api/tasks endpoints.
 * Supports List and Kanban views, search/filter/sort, create/edit/detail modals,
 * inline status transitions, and confirmed deletion.
 */
export function TasksPage() {
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [viewMode, setViewMode] = useState('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('smart');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultCreateStatus, setDefaultCreateStatus] = useState('PENDING');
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
      const data = await getTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      setErrorMessage(extractApiError(error, 'Unable to load your tasks right now.'));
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
          setErrorMessage(extractApiError(error, 'Unable to load your tasks right now.'));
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

  const summary = useMemo(() => summarizeTasks(tasks), [tasks]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        search,
        status: statusFilter,
        priority: priorityFilter,
        sortBy,
      }),
    [tasks, search, statusFilter, priorityFilter, sortBy]
  );

  const hasActiveFilters = Boolean(
    search.trim() || statusFilter !== 'ALL' || priorityFilter !== 'ALL' || sortBy !== 'smart'
  );

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setSortBy('smart');
  };

  const openCreateModal = (initialStatus = 'PENDING') => {
    setEditingTask(null);
    setDefaultCreateStatus(initialStatus);
    setFormOpen(true);
  };

  const openEditModal = (task) => {
    setDetailTask(null);
    setEditingTask(task);
    setDefaultCreateStatus(task.status || 'PENDING');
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
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setUpdatingTaskId(taskId);
    try {
      const updated = await updateTaskStatus(taskId, nextStatus);
      setTasks((prev) => prev.map((item) => (item.id === taskId ? updated : item)));
      setDetailTask((prev) => (prev?.id === taskId ? updated : prev));
      showToast({
        title: 'Status updated',
        message: `"${updated.title}" moved to ${getStatusLabel(updated.status)}.`,
        variant: 'success',
      });
    } catch (error) {
      showToast({
        title: 'Status update failed',
        message: extractApiError(error, 'Could not update task status.'),
        variant: 'error',
      });
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleToggleComplete = (task) => {
    const nextStatus = task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    handleStatusChange(task.id, nextStatus);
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
    <div className="ls-tasks-page">
      <PageHeader
        title="My Tasks"
        subtitle="Create, organize, prioritize, and complete tasks synced with your LifeSync workspace."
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
              onClick={() => openCreateModal('PENDING')}
            >
              Create Task
            </Button>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="Could not load your tasks"
          description={errorMessage}
          onRetry={() => loadTasks()}
        />
      ) : (
        <>
          <TaskSummaryStrip
            summary={summary}
            activeStatus={statusFilter}
            onSelectStatus={setStatusFilter}
          />

          <TaskFilterBar
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />

          {loading ? (
            <SkeletonList rows={5} />
          ) : tasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare size={24} />}
              title="No tasks yet"
              description="Create your first task to track deadlines, priorities, and progress across List or Kanban views."
              actionLabel="Create Your First Task"
              onAction={() => openCreateModal('PENDING')}
            />
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon={<SearchX size={24} />}
              title="No matching tasks"
              description="None of your tasks match the active search or filter criteria."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : viewMode === 'list' ? (
            <TaskListView
              tasks={filteredTasks}
              updatingTaskId={updatingTaskId}
              onToggleComplete={handleToggleComplete}
              onStatusChange={handleStatusChange}
              onViewDetail={setDetailTask}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
            />
          ) : (
            <TaskKanbanBoard
              tasks={filteredTasks}
              updatingTaskId={updatingTaskId}
              onStatusChange={handleStatusChange}
              onViewDetail={setDetailTask}
              onEdit={openEditModal}
              onDelete={setDeleteTarget}
              onCreateInColumn={(colStatus) => openCreateModal(colStatus)}
            />
          )}
        </>
      )}

      <TaskFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={handleTaskSaved}
        initialTask={editingTask}
        defaultStatus={defaultCreateStatus}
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
