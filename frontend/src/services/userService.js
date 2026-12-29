import { apiClient } from './apiClient';

/**
 * Fetches the authenticated user's profile via GET /api/users/profile.
 */
export async function getUserProfile() {
  const response = await apiClient.get('/api/users/profile');
  return response.data;
}
