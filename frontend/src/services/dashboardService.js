import { apiClient } from './apiClient';

/**
 * Fetches task statistics for the authenticated user via GET /api/dashboard.
 */
export async function getDashboardStats() {
  const response = await apiClient.get('/api/dashboard');
  return response.data;
}

/**
 * Checks Spring Boot backend health via GET /api/health.
 */
export async function getHealthStatus() {
  const response = await apiClient.get('/api/health');
  return response.data;
}
