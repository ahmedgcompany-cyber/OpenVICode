const isFileProtocol = typeof window !== "undefined" && window.location.protocol === "file:";

const API_BASE = isFileProtocol
  ? "http://localhost:4096"
  : "/api";

export function api(path: string): string {
  return `${API_BASE}${path}`;
}

export const apiFetch = (path: string, options?: RequestInit) => fetch(api(path), options);

export function sseUrl(path: string): string {
  if (isFileProtocol) return `${API_BASE}${path}`;
  const base = `${window.location.protocol}//${window.location.host}`;
  return `${base}/api${path}`;
}
