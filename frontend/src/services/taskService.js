import { apiClient, TOKEN_STORAGE_KEY } from './apiClient';

let inFlightTasksPromise = null;
let inFlightTasksToken = null;

/**
 * Fetches all tasks for the authenticated user via GET /api/tasks.
 * Coalesces concurrent in-flight requests for the same auth session (e.g., React StrictMode
 * double-mount) while allowing explicit refreshes via { force: true }.
 */
export async function getTasks({ force = false } = {}) {
  const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY) || '';

  if (!force && inFlightTasksPromise && inFlightTasksToken === activeToken) {
    return inFlightTasksPromise;
  }

  const request = apiClient
    .get('/api/tasks')
    .then((response) => response.data)
    .finally(() => {
      if (inFlightTasksPromise === request) {
        inFlightTasksPromise = null;
        inFlightTasksToken = null;
      }
    });

  inFlightTasksPromise = request;
  inFlightTasksToken = activeToken;
  return request;
}

/**
 * Creates a new task via POST /api/tasks.
 */
export async function createTask({ title, description = '', dueDate = null, priority = 'MEDIUM' }) {
  const response = await apiClient.post('/api/tasks', {
    title,
    description: description || null,
    dueDate: dueDate || null,
    priority,
  });
  return response.data;
}

/**
 * Updates an existing task via PUT /api/tasks/{taskId}.
 */
export async function updateTask(taskId, { title, description = '', dueDate = null, priority = 'MEDIUM' }) {
  const response = await apiClient.put(`/api/tasks/${taskId}`, {
    title,
    description: description || null,
    dueDate: dueDate || null,
    priority,
  });
  return response.data;
}

/**
 * Updates a task's status via PATCH /api/tasks/{taskId}/status.
 */
export async function updateTaskStatus(taskId, status) {
  const response = await apiClient.patch(`/api/tasks/${taskId}/status`, { status });
  return response.data;
}

/**
 * Deletes a task via DELETE /api/tasks/{taskId}.
 */
export async function deleteTask(taskId) {
  await apiClient.delete(`/api/tasks/${taskId}`);
}
