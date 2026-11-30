// One shared API client for the whole app. Every request gets the login token automatically.
// Usage:  import { apiFetch } from "./api/client";   const items = await apiFetch("/api/items/");
const BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";
const TOKEN_KEY = "lf_token";
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token) {
  try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
}
// FastAPI returns either a string or a list of {msg} objects in `detail`.
function formatDetail(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => d.msg.replace(/^Value error, /, "")).join(". ");
  return "Something went wrong. Please try again.";
}
export async function apiFetch(path, { method = "GET", body, token } = {}) {
  const authToken = token ?? getToken();
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Expired or revoked token on a normal request: tell the app to log the user out.
    if (res.status === 401 && authToken && !path.startsWith("/api/auth/login")) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    throw new ApiError(res.status, formatDetail(data?.detail));
  }
  return data;
}