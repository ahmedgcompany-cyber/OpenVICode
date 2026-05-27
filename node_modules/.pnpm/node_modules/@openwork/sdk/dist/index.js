export class OpenWorkClient {
    baseUrl;
    token;
    constructor(baseUrl, token) {
        this.baseUrl = baseUrl.replace(/\/+$/, "");
        this.token = token;
    }
    headers() {
        return {
            Authorization: `Bearer ${this.token}`,
            "Content-Type": "application/json",
        };
    }
    async request(path, options) {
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
        return this.request("/health");
    }
    createWorkspace(path, approval = "manual") {
        return this.request("/workspace", {
            method: "POST",
            body: JSON.stringify({ path, approval }),
        });
    }
    getSessions(workspaceId) {
        return this.request(`/workspace/${workspaceId}/sessions`);
    }
    createSession(workspaceId) {
        return this.request(`/workspace/${workspaceId}/sessions`, { method: "POST" });
    }
    sendCommand(workspaceId, prompt, sessionId) {
        return this.request(`/workspace/${workspaceId}/commands`, { method: "POST", body: JSON.stringify({ prompt, sessionId }) });
    }
    getAudit(workspaceId, limit = 50) {
        return this.request(`/workspace/${workspaceId}/audit?limit=${limit}`);
    }
    approvePermission(workspaceId, permissionId, scope) {
        return this.request(`/workspace/${workspaceId}/permissions/${permissionId}`, {
            method: "POST",
            body: JSON.stringify({ decision: "approved", scope }),
        });
    }
    denyPermission(workspaceId, permissionId) {
        return this.request(`/workspace/${workspaceId}/permissions/${permissionId}`, {
            method: "POST",
            body: JSON.stringify({ decision: "denied", scope: "once" }),
        });
    }
    subscribeToEvents(workspaceId, onEvent) {
        const url = `${this.baseUrl}/workspace/${workspaceId}/events`;
        const es = new EventSource(url);
        es.onmessage = (msg) => {
            try {
                onEvent(JSON.parse(msg.data));
            }
            catch { }
        };
        return () => es.close();
    }
}
export function createClient(baseUrl, token) {
    return new OpenWorkClient(baseUrl, token);
}
//# sourceMappingURL=index.js.map