// Shared API configuration using Vite environment variable.
// In production, set VITE_API_URL to your deployed Render backend URL.
// In local dev without VITE_API_URL, Vite proxies /api to the backend server.
const rawEnvUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export const API_BASE_URL = rawEnvUrl
  ? rawEnvUrl.endsWith('/api')
    ? rawEnvUrl
    : `${rawEnvUrl}/api`
  : '/api';

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      'Unable to reach the server. Please verify that the backend API is running and accessible.'
    );
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const errorMessage =
      (data && data.message) || `Request failed with status ${response.status}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}
