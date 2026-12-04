import { API_BASE_URL } from './config';

// Calls GET /demo/ping on the backend and returns the parsed JSON body.
export async function pingBackend() {
  const res = await fetch(`${API_BASE_URL}/demo/ping`);
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(body?.message || `Request failed with status ${res.status}`);
  }
  return body;
}
