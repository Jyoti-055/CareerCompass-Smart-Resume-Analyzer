const rawBase = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

/** Normalized backend API base URL without a trailing slash. */
export const API_BASE = rawBase.replace(/\/+$/, "");

/** Build a full backend API endpoint URL. */
export function apiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalizedPath}`;
}
