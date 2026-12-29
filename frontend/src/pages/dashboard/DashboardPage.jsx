import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button, ErrorState } from '../../components/common';
import { DeadlinesTimeline } from '../../components/dashboard/DeadlinesTimeline';
import { DocumentsSnapshotCard } from '../../components/dashboard/DocumentsSnapshotCard';
import { LifeAtAGlanceSection } from '../../components/dashboard/LifeAtAGlanceSection';
import { PriorityTasksPanel } from '../../components/dashboard/PriorityTasksPanel';
import { PrototypePreviewSection } from '../../components/dashboard/PrototypePreviewSection';
import { QuickCreateTaskModal } from '../../components/dashboard/QuickCreateTaskModal';
import { QuickUploadDocModal } from '../../components/dashboard/QuickUploadDocModal';
import { RecentActivityFeed } from '../../components/dashboard/RecentActivityFeed';
import { WelcomeHeader } from '../../components/dashboard/WelcomeHeader';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiError } from '../../services/apiClient';
import { getDashboardStats, getHealthStatus } from '../../services/dashboardService';
import { downloadDocument, getDocuments } from '../../services/documentService';
import { getTasks, updateTaskStatus } from '../../services/taskService';

/**
 * Main LifeSync Dashboard combining live backend statistics, tasks, deadlines,
 * documents, and clearly separated prototype workflow previews.
 */
export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [healthOnline, setHealthOnline] = useState(true);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statsError, setStatsError] = useState('');
  const [tasksError, setTasksError] = useState('');
  const [docsError, setDocsError] = useState('');

  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [downloadingDocId, setDownloadingDocId] = useState(null);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [uploadDocOpen, setUploadDocOpen] = useState(false);

  const fetchDashboardPayload = useCallback(async () => {
    const [statsRes, tasksRes, docsRes, healthRes] = await Promise.allSettled([
      getDashboardStats(),
      getTasks(),
      getDocuments(),
      getHealthStatus(),
    ]);

    const coreFailed =
      statsRes.status === 'rejected' &&
      tasksRes.status === 'rejected' &&
      docsRes.status === 'rejected';

    if (coreFailed) {
      return {
        error: extractApiError(statsRes.reason, 'Unable to load dashboard data from the backend.'),
        healthOnline: false,
      };
    }

    return {
      error: '',
      stats: statsRes.status === 'fulfilled' ? statsRes.value : null,
      tasks: tasksRes.status === 'fulfilled' ? tasksRes.value : null,
      documents: docsRes.status === 'fulfilled' ? docsRes.value : null,
      statsError:
        statsRes.status === 'rejected'
          ? extractApiError(statsRes.reason, 'Unable to load summary metrics.')
          : '',
      tasksError:
        tasksRes.status === 'rejected'
          ? extractApiError(tasksRes.reason, 'Unable to load tasks.')
          : '',
      docsError:
        docsRes.status === 'rejected'
          ? extractApiError(docsRes.reason, 'Unable to load documents.')
          : '',
      healthOnline: healthRes.status === 'fulfilled' && healthRes.value?.status === 'UP',
    };
  }, []);

  const applyDashboardResult = useCallback((result) => {
    setErrorMessage(result.error);
    setHealthOnline(result.healthOnline);
    if (!result.error) {
      if (result.stats !== null) setStats(result.stats);
      if (result.tasks !== null) setTasks(Array.isArray(result.tasks) ? result.tasks : []);
      if (result.documents !== null) {
        setDocuments(Array.isArray(result.documents) ? result.documents : []);
      }
      setStatsError(result.statsError || '');
      setTasksError(result.tasksError || '');
      setDocsError(result.docsError || '');
    } else {
      setStatsError('');
      setTasksError('');
      setDocsError('');
    }
  }, []);

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage('');

      const result = await fetchDashboardPayload();
      applyDashboardResult(result);

      setLoading(false);
      setRefreshing(false);
    },
    [fetchDashboardPayload, applyDashboardResult]
  );

  useEffect(() => {
    let active = true;
    fetchDashboardPayload().then((result) => {
      if (!active) return;
      applyDashboardResult(result);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchDashboardPayload, applyDashboardResult]);

  const handleTaskStatusChange = async (taskId, nextStatus) => {
    setUpdatingTaskId(taskId);
    try {
      await updateTaskStatus(taskId, nextStatus);
      showToast({
        title: 'Task updated',
        message: `Task marked as ${nextStatus.replace('_', ' ').toLowerCase()}.`,
        variant: 'success',
      });
      await loadDashboard({ silent: true });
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

  const handleDownloadDocument = async (doc) => {
    setDownloadingDocId(doc.id);
    try {
      await downloadDocument(doc.id, doc.originalFilename || doc.title);
    } catch (error) {
      showToast({
        title: 'Download failed',
        message: extractApiError(error, 'Unable to download this document.'),
        variant: 'error',
      });
    } finally {
      setDownloadingDocId(null);
    }
  };

  return (
    <div className="ls-dash-stack">
      <WelcomeHeader
        user={user}
        stats={stats}
        healthOnline={healthOnline}
        refreshing={refreshing}
        onRefresh={() => loadDashboard({ silent: true })}
        onOpenCreateTask={() => setCreateTaskOpen(true)}
        onOpenUploadDoc={() => setUploadDocOpen(true)}
      />

      {errorMessage ? (
        <ErrorState
          title="Could not connect to LifeSync workspace"
          description={errorMessage}
          onRetry={() => loadDashboard()}
        />
      ) : (
        <>
          {!loading && (statsError || tasksError || docsError) ? (
            <div className="ls-partial-alert" role="alert">
              <div className="ls-partial-alert-body">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong>Some dashboard sections could not be refreshed</strong>
                  <ul className="ls-partial-alert-list">
                    {statsError ? <li>Summary metrics: {statsError}</li> : null}
                    {tasksError ? <li>Tasks: {tasksError}</li> : null}
                    {docsError ? <li>Documents: {docsError}</li> : null}
                  </ul>
                  <p className="ls-partial-alert-note">
                    Previously loaded data (if available) is preserved below.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RefreshCw size={14} className={refreshing ? 'ls-spin' : ''} />}
                onClick={() => loadDashboard({ silent: true })}
                disabled={refreshing}
              >
                Retry
              </Button>
            </div>
          ) : null}

          <LifeAtAGlanceSection
            stats={stats}
            tasks={tasks}
            statsError={statsError}
            tasksError={tasksError}
            loading={loading}
            onRetry={() => loadDashboard({ silent: true })}
            onCreateTask={() => setCreateTaskOpen(true)}
          />

          <div className="ls-ops-grid">
            <DeadlinesTimeline
              tasks={tasks}
              errorMessage={tasksError}
              loading={loading}
              updatingTaskId={updatingTaskId}
              onRetry={() => loadDashboard({ silent: true })}
              onMarkComplete={(taskId) => handleTaskStatusChange(taskId, 'COMPLETED')}
              onCreateTask={() => setCreateTaskOpen(true)}
            />

            <PriorityTasksPanel
              tasks={tasks}
              errorMessage={tasksError}
              loading={loading}
              updatingTaskId={updatingTaskId}
              onRetry={() => loadDashboard({ silent: true })}
              onStatusChange={handleTaskStatusChange}
              onCreateTask={() => setCreateTaskOpen(true)}
            />
          </div>

          <div className="ls-lower-grid">
            <DocumentsSnapshotCard
              documents={documents}
              errorMessage={docsError}
              loading={loading}
              downloadingId={downloadingDocId}
              onRetry={() => loadDashboard({ silent: true })}
              onDownload={handleDownloadDocument}
              onUploadDoc={() => setUploadDocOpen(true)}
            />

            <RecentActivityFeed
              tasks={tasks}
              documents={documents}
              tasksError={tasksError}
              docsError={docsError}
              loading={loading}
            />
          </div>

          <PrototypePreviewSection />
        </>
      )}

      <QuickCreateTaskModal
        isOpen={createTaskOpen}
        onClose={() => setCreateTaskOpen(false)}
        onCreated={() => loadDashboard({ silent: true })}
      />

      <QuickUploadDocModal
        isOpen={uploadDocOpen}
        onClose={() => setUploadDocOpen(false)}
        onUploaded={() => loadDashboard({ silent: true })}
      />
    </div>
  );
}
