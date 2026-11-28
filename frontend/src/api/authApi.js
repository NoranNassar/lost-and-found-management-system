const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// FastAPI returns either a string or a list of {msg} objects in `detail`.
function formatDetail(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg.replace(/^Value error, /, "")).join(". ");
  }
  return "Something went wrong. Please try again.";
}

async function request(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api/auth${path}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, formatDetail(data?.detail));
  return data;
}

export const registerUser = (payload) => request("/register", { method: "POST", body: payload });
export const loginUser = (payload) => request("/login", { method: "POST", body: payload });
export const logoutUser = (token) => request("/logout", { method: "POST", token });
export const fetchMe = (token) => request("/me", { token });
