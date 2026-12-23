const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
let token = sessionStorage.getItem('taskflow_token') || '';
export const setToken = value => { token = value || ''; value ? sessionStorage.setItem('taskflow_token', value) : sessionStorage.removeItem('taskflow_token'); };
export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
  const response = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}
