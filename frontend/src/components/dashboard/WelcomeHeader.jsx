import { CalendarDays, Plus, RefreshCw, Sun, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button } from '../common';
import { formatFullDate, getTimeGreeting } from '../../utils/dateUtils';

/**
 * Personalized welcome header showing the logged-in user's name, current date,
 * live backend status, real summary copy, and primary dashboard quick actions.
 */
export function WelcomeHeader({
  user,
  stats,
  healthOnline,
  refreshing,
  onRefresh,
  onOpenCreateTask,
  onOpenUploadDoc,
}) {
  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'there';
  const greeting = getTimeGreeting();
  const formattedDate = formatFullDate();

  const total = stats?.totalTasks ?? 0;
  const overdue = stats?.overdueTasks ?? 0;
  const inProgress = stats?.inProgressTasks ?? 0;

  let summaryLine = 'Your workspace is clear. Create a task or upload an important document to get started.';
  if (total > 0) {
    if (overdue > 0) {
      summaryLine = `You have ${overdue} overdue ${overdue === 1 ? 'task' : 'tasks'} and ${inProgress} in progress across your workspace.`;
    } else {
      summaryLine = `You have ${inProgress} ${inProgress === 1 ? 'task' : 'tasks'} in progress and no overdue deadlines.`;
    }
  }

  return (
    <section className="ls-dash-hero" aria-label="Workspace overview">
      <div>
        <div className="ls-dash-date-row">
          <span className="ls-dash-date-pill">
            <Sun size={13} aria-hidden="true" />
            <span>{formattedDate}</span>
          </span>
          <Badge variant={healthOnline ? 'success' : 'warning'} dot>
            {healthOnline ? 'Spring Boot Live' : 'Backend Offline'}
          </Badge>
        </div>

        <h1>
          {greeting}, {firstName}
          <span>.</span>
        </h1>
        <p className="ls-dash-hero-sub">{summaryLine}</p>
      </div>

      <div className="ls-dash-hero-actions">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<RefreshCw size={15} className={refreshing ? 'ls-spin' : ''} />}
          onClick={onRefresh}
          disabled={refreshing}
        >
          Refresh
        </Button>
        <Link to="/calendar">
          <Button variant="outline" size="sm" leftIcon={<CalendarDays size={15} />}>
            Calendar
          </Button>
        </Link>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Upload size={15} />}
          onClick={onOpenUploadDoc}
        >
          Upload Document
        </Button>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus size={15} />}
          onClick={onOpenCreateTask}
        >
          Create Task
        </Button>
      </div>
    </section>
  );
}
