import { API_BASE_URL } from './config';

// Tokens live in localStorage so a page refresh keeps you logged in.
// Note: any script running on this page can read localStorage, so never
// add untrusted third-party scripts to the admin panel.
const ACCESS_KEY = 'aithon_admin_access_token';
const REFRESH_KEY = 'aithon_admin_refresh_token';
const USER_KEY = 'aithon_admin_user';

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

function saveSession({ access_token, refresh_token, user }) {
  if (access_token) localStorage.setItem(ACCESS_KEY, access_token);
  if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  [ACCESS_KEY, REFRESH_KEY, USER_KEY].forEach((k) => localStorage.removeItem(k));
}

// Thrown when the user must log in again.
export class SessionExpiredError extends Error {}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // "Failed to fetch": server down, no internet, or blocked by CORS.
    throw new Error('Cannot reach the server (network or CORS problem)');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.message || `Request failed with status ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

async function refreshTokens() {
  const refresh_token = localStorage.getItem(REFRESH_KEY);
  if (!refresh_token) throw new SessionExpiredError('Please log in again');
  try {
    const data = await request('/auth/refresh', { method: 'POST', body: { refresh_token } });
    saveSession(data.data);
  } catch (err) {
    if (err.status === 401) {
      clearSession();
      throw new SessionExpiredError('Session expired. Please log in again.');
    }
    throw err;
  }
}

// Calls a protected endpoint. On 401 it refreshes the tokens once and retries.
async function authRequest(path, options = {}) {
  try {
    return await request(path, { ...options, token: localStorage.getItem(ACCESS_KEY) });
  } catch (err) {
    if (err.status !== 401) throw err;
    await refreshTokens();
    return request(path, { ...options, token: localStorage.getItem(ACCESS_KEY) });
  }
}

// Logs in and only keeps the session if the user is an admin.
export async function login(email, password) {
  const data = await request('/auth/login', { method: 'POST', body: { email, password } });
  const { user } = data.data;
  if (user.role !== 'admin') {
    // Cancel the tokens we just got: this person may not use the admin panel.
    await request('/auth/logout', { method: 'POST', token: data.data.access_token }).catch(() => {});
    throw new Error('This account is not an admin');
  }
  saveSession(data.data);
  return user;
}

export async function logout() {
  try {
    await authRequest('/auth/logout', { method: 'POST' });
  } catch {
    // Log out locally even if the server call fails.
  } finally {
    clearSession();
  }
}

export async function getUsers() {
  const data = await authRequest('/admin/users');
  return data.data;
}

// Calls GET /demo/ping on the backend and returns the parsed JSON body.
export async function pingBackend() {
  return request('/demo/ping');
}
