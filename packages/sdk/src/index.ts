import type { SSEEvent, HealthResponse, AuditEntry, Session } from "@openwork/shared";

export class OpenWorkClient {
  private baseUrl: string;
  private token: string;

  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.token = token;
  }

  private headers() {
    return {
      Authorization: `Bearer ${this.token}`,
      "Content-Type": "application/json",
    };
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: { ...this.headers(), ...options?.headers },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: res.statusText }));
      throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
  }

  health() {
    return this.request<HealthResponse>("/health");
  }

  createWorkspace(path: string, approval = "manual") {
    return this.request<{ id: string }>("/workspace", {
      method: "POST",
      body: JSON.stringify({ path, approval }),
    });
  }

  getSessions(workspaceId: string) {
    return this.request<Session[]>(`/workspace/${workspaceId}/sessions`);
  }

  createSession(workspaceId: string) {
    return this.request<Session>(`/workspace/${workspaceId}/sessions`, { method: "POST" });
  }

  sendCommand(workspaceId: string, prompt: string, sessionId: string) {
    return this.request<{ sessionId: string; status: string }>(
      `/workspace/${workspaceId}/commands`,
      { method: "POST", body: JSON.stringify({ prompt, sessionId }) }
    );
  }

  getAudit(workspaceId: string, limit = 50) {
    return this.request<AuditEntry[]>(`/workspace/${workspaceId}/audit?limit=${limit}`);
  }

  approvePermission(workspaceId: string, permissionId: string, scope: "once" | "session" | "always") {
    return this.request(`/workspace/${workspaceId}/permissions/${permissionId}`, {
      method: "POST",
      body: JSON.stringify({ decision: "approved", scope }),
    });
  }

  denyPermission(workspaceId: string, permissionId: string) {
    return this.request(`/workspace/${workspaceId}/permissions/${permissionId}`, {
      method: "POST",
      body: JSON.stringify({ decision: "denied", scope: "once" }),
    });
  }

  subscribeToEvents(workspaceId: string, onEvent: (event: SSEEvent) => void): () => void {
    const url = `${this.baseUrl}/workspace/${workspaceId}/events`;
    const es = new EventSource(url);
    es.onmessage = (msg) => {
      try { onEvent(JSON.parse(msg.data)); } catch {}
    };
    return () => es.close();
  }
}

export function createClient(baseUrl: string, token: string) {
  return new OpenWorkClient(baseUrl, token);
}
