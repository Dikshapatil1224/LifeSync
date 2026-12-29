import { apiClient } from './apiClient';

/**
 * Registers a new user account (returns RegisterResponse without a JWT).
 */
export async function registerUser({ fullName, email, password }) {
  const response = await apiClient.post('/api/auth/register', {
    fullName,
    email,
    password,
  });
  return response.data;
}

/**
 * Authenticates an existing user and returns LoginResponse containing the JWT token.
 */
export async function loginUser({ email, password }) {
  const response = await apiClient.post('/api/auth/login', {
    email,
    password,
  });
  return response.data;
}
