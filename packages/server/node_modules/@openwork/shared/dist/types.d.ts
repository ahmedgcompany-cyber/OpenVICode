export type TokenScope = "owner" | "collaborator" | "viewer";
export type ApprovalMode = "manual" | "auto";
export type WorkspaceStatus = "idle" | "active" | "reloading" | "error";
export interface SkillRef {
    name: string;
    path: string;
    enabled: boolean;
}
export interface PluginRef {
    name: string;
    package: string;
    enabled: boolean;
}
export interface MCPRef {
    name: string;
    transport: "stdio" | "http";
    command?: string;
    url?: string;
    enabled: boolean;
}
export interface ProviderRef {
    name: string;
    provider: string;
    apiKey?: string;
    baseUrl?: string;
    model?: string;
    enabled: boolean;
}
export interface CommandRef {
    name: string;
    prompt: string;
    shortcut?: string;
}
export interface WorkspaceConfig {
    version: 1;
    approval: ApprovalMode;
    skills: SkillRef[];
    plugins: PluginRef[];
    mcpConnectors: MCPRef[];
    commands: CommandRef[];
    providers?: ProviderRef[];
    defaultModel?: string;
    systemPrompt?: string;
    temperature?: number;
    agentName?: string;
    agentPersonality?: string;
    customInstructions?: string;
    customRules?: string;
    defaultPermissionScope?: PermissionScope;
    maxSubAgents?: number;
    subagentModel?: string;
    reviewOnSave?: boolean;
    reviewDepth?: string;
    shell?: string;
    commandApproval?: boolean;
    tabSize?: number;
    wordWrap?: boolean;
    formatOnSave?: boolean;
    languageServers?: boolean;
    autocomplete?: boolean;
    goToDefinition?: boolean;
    findReferences?: boolean;
}
export interface Workspace {
    id: string;
    path: string;
    config: WorkspaceConfig;
    status: WorkspaceStatus;
}
export type SessionStatus = "active" | "idle" | "completed" | "error";
export interface Session {
    id: string;
    workspaceId: string;
    status: SessionStatus;
    createdAt: string;
    tokenCount: number;
    cost: number;
    model: string;
}
export type PermissionScope = "once" | "session" | "always";
export type PermissionStatus = "pending" | "approved" | "denied" | "timeout";
export interface PermissionRequest {
    id: string;
    sessionId: string;
    workspaceId: string;
    action: string;
    target: string;
    reason: string;
    status: PermissionStatus;
    scope: PermissionScope;
    createdAt: string;
    expiresAt: string;
    resolvedAt?: string;
    resolvedBy?: string;
}
export interface AuditEntry {
    timestamp: string;
    actor: string;
    action: string;
    target: string;
    detail: string;
    sessionId?: string;
    workspaceId: string;
}
export interface HealthResponse {
    status: "ok" | "error";
    uptime: number;
    version: string;
}
export type SSEEvent = {
    type: "thought";
    content: string;
} | {
    type: "tool_call";
    tool: string;
    args: unknown;
    result?: unknown;
} | {
    type: "step";
    label: string;
    status: "start" | "complete" | "error";
} | {
    type: "result";
    content: string;
} | {
    type: "error";
    content: string;
} | {
    type: "permission";
    workspaceId: string;
    request: PermissionRequest;
} | {
    type: "reload_required";
    reason: string;
} | {
    type: "session_status";
    sessionId: string;
    status: SessionStatus;
};
export interface LogEntry {
    ts: string;
    level: "DEBUG" | "INFO" | "WARN" | "ERROR";
    module: string;
    workspace?: string;
    session?: string;
    message: string;
    data?: unknown;
}
//# sourceMappingURL=types.d.ts.map