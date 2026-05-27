import type { SSEEvent, HealthResponse, AuditEntry, Session } from "@openwork/shared";
export declare class OpenWorkClient {
    private baseUrl;
    private token;
    constructor(baseUrl: string, token: string);
    private headers;
    private request;
    health(): Promise<HealthResponse>;
    createWorkspace(path: string, approval?: string): Promise<{
        id: string;
    }>;
    getSessions(workspaceId: string): Promise<Session[]>;
    createSession(workspaceId: string): Promise<Session>;
    sendCommand(workspaceId: string, prompt: string, sessionId: string): Promise<{
        sessionId: string;
        status: string;
    }>;
    getAudit(workspaceId: string, limit?: number): Promise<AuditEntry[]>;
    approvePermission(workspaceId: string, permissionId: string, scope: "once" | "session" | "always"): Promise<unknown>;
    denyPermission(workspaceId: string, permissionId: string): Promise<unknown>;
    subscribeToEvents(workspaceId: string, onEvent: (event: SSEEvent) => void): () => void;
}
export declare function createClient(baseUrl: string, token: string): OpenWorkClient;
//# sourceMappingURL=index.d.ts.map