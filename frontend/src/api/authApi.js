import { apiFetch } from "./client";
export { ApiError } from "./client";
export const registerUser = (payload) => apiFetch("/api/auth/register", { method: "POST", body: payload });
export const loginUser = (payload) => apiFetch("/api/auth/login", { method: "POST", body: payload });
export const logoutUser = (token) => apiFetch("/api/auth/logout", { method: "POST", token });
export const fetchMe = (token) => apiFetch("/api/auth/me", { token });