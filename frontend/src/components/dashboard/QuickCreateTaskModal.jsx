import { TaskFormModal } from '../tasks/TaskFormModal';

/**
 * Dashboard task creation wrapper reusing the shared TaskFormModal component.
 */
export function QuickCreateTaskModal({ isOpen, onClose, onCreated }) {
  return (
    <TaskFormModal
      isOpen={isOpen}
      onClose={onClose}
      onSaved={onCreated}
    />
  );
}
