import { Calendar, CheckCircle2, Clock, Edit3, Trash2 } from 'lucide-react';
import { Badge, Button, Modal } from '../common';
import { formatRelativeDateTime, formatShortDate, getDueStatus } from '../../utils/dateUtils';
import {
  getDueBadgeVariant,
  getPriorityBadgeVariant,
  getPriorityLabel,
  getStatusBadgeVariant,
  getStatusLabel,
  TASK_STATUS_OPTIONS,
} from '../../utils/taskUtils';

/**
 * Displays complete task details, timestamps, urgency indicators, and quick actions.
 */
export function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  updating = false,
}) {
  if (!task) return null;

  const dueInfo = getDueStatus(task.dueDate, task.status);
  const isCompleted = task.status === 'COMPLETED';

  return (
    <Modal
      isOpen={Boolean(task)}
      onClose={onClose}
      title={task.title}
      subtitle={`Task #${task.id} • Created ${formatRelativeDateTime(task.createdAt) || 'recently'}`}
      size="md"
      footer={
        <>
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 size={15} />}
            onClick={() => onDelete(task)}
            disabled={updating}
          >
            Delete
          </Button>
          <div style={{ flex: 1 }} />
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Edit3 size={15} />}
            onClick={() => onEdit(task)}
            disabled={updating}
          >
            Edit Task
          </Button>
          <Button
            variant={isCompleted ? 'secondary' : 'primary'}
            size="sm"
            leftIcon={<CheckCircle2 size={15} />}
            loading={updating}
            onClick={() =>
              onStatusChange(task.id, isCompleted ? 'PENDING' : 'COMPLETED')
            }
          >
            {isCompleted ? 'Reopen Task' : 'Mark Completed'}
          </Button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Badge variant={getStatusBadgeVariant(task.status)} size="md" dot>
            {getStatusLabel(task.status)}
          </Badge>
          <Badge variant={getPriorityBadgeVariant(task.priority)} size="md">
            {getPriorityLabel(task.priority)} Priority
          </Badge>
          <Badge variant={getDueBadgeVariant(dueInfo.urgency)} size="md">
            {dueInfo.label}
          </Badge>
        </div>

        <div>
          <h4 style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', marginBottom: 6 }}>
            Description
          </h4>
          <p
            style={{
              fontSize: '0.9rem',
              lineHeight: 1.65,
              color: task.description ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
              whiteSpace: 'pre-wrap',
            }}
          >
            {task.description || 'No description provided for this task.'}
          </p>
        </div>

        <div className="ls-task-detail-meta">
          <div className="ls-task-detail-cell">
            <span>Due Date</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.875rem' }}>
              <Calendar size={14} style={{ color: 'var(--color-forest)' }} />
              <span>{formatShortDate(task.dueDate)}</span>
            </div>
          </div>

          <div className="ls-task-detail-cell">
            <span>Created</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.875rem' }}>
              <Clock size={14} style={{ color: 'var(--color-forest)' }} />
              <span>
                {task.createdAt
                  ? new Date(task.createdAt).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })
                  : '—'}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="task-detail-status-select"
            style={{
              display: 'block',
              fontSize: '0.78125rem',
              fontWeight: 700,
              color: 'var(--color-text-secondary)',
              marginBottom: 6,
            }}
          >
            Quick Status Transition
          </label>
          <select
            id="task-detail-status-select"
            className="ls-task-filter-select"
            style={{ width: '100%' }}
            value={task.status}
            disabled={updating}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
          >
            {TASK_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </Modal>
  );
}
