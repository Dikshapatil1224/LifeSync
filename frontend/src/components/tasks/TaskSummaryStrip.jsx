import { AlertCircle, CheckCircle2, CircleDashed, Clock3, ListTodo } from 'lucide-react';

/**
 * Interactive 5-chip summary strip showing live task totals and quick status filtering.
 */
export function TaskSummaryStrip({ summary, activeStatus, onSelectStatus }) {
  const chips = [
    { id: 'ALL', label: 'All Tasks', count: summary.total, icon: ListTodo, danger: false },
    { id: 'PENDING', label: 'Pending', count: summary.pending, icon: CircleDashed, danger: false },
    { id: 'IN_PROGRESS', label: 'In Progress', count: summary.inProgress, icon: Clock3, danger: false },
    { id: 'COMPLETED', label: 'Completed', count: summary.completed, icon: CheckCircle2, danger: false },
    { id: 'OVERDUE', label: 'Overdue', count: summary.overdue, icon: AlertCircle, danger: summary.overdue > 0 },
  ];

  return (
    <div className="ls-task-summary-strip" role="group" aria-label="Task status summary filters">
      {chips.map((chip) => {
        const Icon = chip.icon;
        const isActive = activeStatus === chip.id;

        return (
          <button
            key={chip.id}
            type="button"
            className={[
              'ls-task-stat-chip',
              isActive ? 'ls-task-stat-chip--active' : '',
              chip.danger ? 'ls-task-stat-chip--danger' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-pressed={isActive}
            onClick={() => onSelectStatus(isActive && chip.id !== 'ALL' ? 'ALL' : chip.id)}
          >
            <div>
              <span className="ls-task-stat-chip-label">{chip.label}</span>
              <strong className="tabular-nums">{chip.count}</strong>
            </div>
            <div className="ls-task-stat-icon" aria-hidden="true">
              <Icon size={17} />
            </div>
          </button>
        );
      })}
    </div>
  );
}
