import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button, Input, Modal, Select, Textarea } from '../common';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../services/apiClient';
import { createTask, updateTask, updateTaskStatus } from '../../services/taskService';
import {
  getStatusLabel,
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from '../../utils/taskUtils';

function TaskFormBody({ initialTask, defaultStatus, defaultDueDate, onSaved, onClose, setSaving }) {
  const { showToast } = useToast();
  const [baseline, setBaseline] = useState(initialTask || null);

  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || defaultDueDate || '');
  const [priority, setPriority] = useState(initialTask?.priority || 'MEDIUM');
  const [status, setStatus] = useState(initialTask?.status || defaultStatus || 'PENDING');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  const validate = () => {
    const trimmedTitle = title.trim();
    const errors = {};

    if (!trimmedTitle) {
      errors.title = 'Task title is required.';
    } else if (trimmedTitle.length > 150) {
      errors.title = 'Title cannot exceed 150 characters.';
    }

    if (description.length > 1000) {
      errors.description = 'Description cannot exceed 1000 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!validate()) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null,
      priority,
    };

    setSaving(true);
    try {
      if (!baseline) {
        const created = await createTask(payload);

        if (status !== 'PENDING') {
          try {
            const withStatus = await updateTaskStatus(created.id, status);
            showToast({
              title: 'Task created',
              message: `"${withStatus.title}" added to your workspace.`,
              variant: 'success',
            });
            onSaved(withStatus, { mode: 'create' });
            onClose();
            return;
          } catch (statusErr) {
            const reason = extractApiError(statusErr, 'Status update failed.');
            setBaseline(created);
            onSaved(created, { mode: 'create', partialFailure: true });
            setFormError(
              `Task was saved as Pending, but setting status to ${getStatusLabel(status)} failed: ${reason} Retry Save to update status or Cancel to keep it as Pending.`
            );
            showToast({
              title: 'Partial update',
              message: `"${created.title}" was created as Pending, but status update failed.`,
              variant: 'warning',
            });
            return;
          }
        }

        showToast({
          title: 'Task created',
          message: `"${created.title}" added to your workspace.`,
          variant: 'success',
        });
        onSaved(created, { mode: 'create' });
        onClose();
        return;
      }

      const metadataChanged =
        payload.title !== (baseline.title || '') ||
        (payload.description || '') !== (baseline.description || '') ||
        (payload.dueDate || null) !== (baseline.dueDate || null) ||
        payload.priority !== (baseline.priority || 'MEDIUM');

      const statusChanged = status !== baseline.status;

      if (!metadataChanged && !statusChanged) {
        onClose();
        return;
      }

      let latestTask = baseline;

      if (metadataChanged) {
        latestTask = await updateTask(baseline.id, payload);
      }

      if (statusChanged) {
        try {
          latestTask = await updateTaskStatus(latestTask.id, status);
        } catch (statusErr) {
          const reason = extractApiError(statusErr, 'Status update failed.');
          if (metadataChanged) {
            setBaseline(latestTask);
            onSaved(latestTask, { mode: 'edit', partialFailure: true });
            setFormError(
              `Task details were saved, but changing status to ${getStatusLabel(status)} failed: ${reason} Retry Save to update status.`
            );
            showToast({
              title: 'Partial update',
              message: 'Task details saved, but the status change did not complete.',
              variant: 'warning',
            });
          } else {
            setFormError(reason);
          }
          return;
        }
      }

      showToast({
        title: 'Task updated',
        message: `"${latestTask.title}" has been saved.`,
        variant: 'success',
      });
      onSaved(latestTask, { mode: 'edit' });
      onClose();
    } catch (err) {
      setFormError(extractApiError(err, 'Unable to save task. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      id="lifesync-task-form"
      onSubmit={handleSubmit}
      noValidate
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
    >
      {formError ? (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '11px 13px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-danger-soft)',
            color: '#a33e36',
            fontSize: '0.84375rem',
            fontWeight: 500,
          }}
        >
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{formError}</span>
        </div>
      ) : null}

      <Input
        label="Task Title"
        placeholder="e.g., Submit scholarship income certificate"
        value={title}
        maxLength={150}
        onChange={(e) => {
          setTitle(e.target.value);
          if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: '' }));
        }}
        error={fieldErrors.title}
        required
      />

      <Textarea
        label="Description"
        placeholder="Optional details, portal link, or required documents..."
        value={description}
        maxLength={1000}
        onChange={(e) => {
          setDescription(e.target.value);
          if (fieldErrors.description) setFieldErrors((prev) => ({ ...prev, description: '' }));
        }}
        error={fieldErrors.description}
        hint={`${description.length}/1000 characters`}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
        <Input
          label="Due Date"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <Select
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          options={TASK_PRIORITY_OPTIONS}
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={TASK_STATUS_OPTIONS}
        />
      </div>
    </form>
  );
}

/**
 * Unified Create / Edit Task modal backed by POST /api/tasks, PUT /api/tasks/{id},
 * and PATCH /api/tasks/{id}/status with safe partial-failure handling.
 */
export function TaskFormModal({
  isOpen,
  onClose,
  onSaved,
  initialTask = null,
  defaultStatus = 'PENDING',
  defaultDueDate = '',
}) {
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(initialTask?.id);

  const handleClose = () => {
    if (!saving) onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      subtitle={
        isEditing
          ? 'Update task details, due date, priority, or workflow status.'
          : 'Saved directly to your LifeSync PostgreSQL workspace.'
      }
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="lifesync-task-form" variant="primary" loading={saving}>
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </>
      }
    >
      {isOpen ? (
        <TaskFormBody
          key={`${initialTask?.id || 'new'}-${defaultStatus}-${defaultDueDate}`}
          initialTask={initialTask}
          defaultStatus={defaultStatus}
          defaultDueDate={defaultDueDate}
          onSaved={onSaved}
          onClose={onClose}
          setSaving={setSaving}
        />
      ) : null}
    </Modal>
  );
}
