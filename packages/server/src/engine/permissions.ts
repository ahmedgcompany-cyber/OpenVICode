import type { PermissionRequest, PermissionScope, PermissionStatus } from "@openwork/shared";
import { PERMISSION_TIMEOUT_MS } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("permissions");

export class PermissionQueue {
  private requests = new Map<string, PermissionRequest>();
  private timeouts = new Map<string, ReturnType<typeof setTimeout>>();
  private sessionScopes = new Map<string, Map<string, PermissionScope>>();
  private alwaysScopes = new Map<string, PermissionScope>();
  private onNewRequest: ((req: PermissionRequest) => void) | null = null;
  private onStatusChange: ((req: PermissionRequest) => void) | null = null;

  onNewRequestCallback(fn: (req: PermissionRequest) => void) {
    this.onNewRequest = fn;
  }

  onStatusChangeCallback(fn: (req: PermissionRequest) => void) {
    this.onStatusChange = fn;
  }

  create(sessionId: string, workspaceId: string, action: string, target: string, reason: string): PermissionRequest {
    const id = crypto.randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + PERMISSION_TIMEOUT_MS);

    const req: PermissionRequest = {
      id, sessionId, workspaceId, action, target, reason,
      status: "pending", scope: "once",
      createdAt: now.toISOString(), expiresAt: expiresAt.toISOString(),
    };

    this.requests.set(id, req);
    this.onNewRequest?.(req);

    const timeout = setTimeout(() => {
      const r = this.requests.get(id);
      if (r && r.status === "pending") {
        r.status = "timeout";
        r.resolvedAt = new Date().toISOString();
        r.resolvedBy = "system";
        this.onStatusChange?.(r);
        log.warn(`Permission ${id} auto-denied (timeout): ${action} ${target}`);
      }
      this.timeouts.delete(id);
    }, PERMISSION_TIMEOUT_MS);

    this.timeouts.set(id, timeout);
    return req;
  }

  get(id: string): PermissionRequest | undefined {
    return this.requests.get(id);
  }

  getPendingForSession(sessionId: string): PermissionRequest[] {
    return Array.from(this.requests.values()).filter(
      (r) => r.sessionId === sessionId && r.status === "pending"
    );
  }

  resolve(id: string, decision: "approved" | "denied", scope: PermissionScope, actor: string): PermissionRequest | null {
    const req = this.requests.get(id);
    if (!req || req.status !== "pending") return null;

    req.status = decision;
    req.scope = scope;
    req.resolvedAt = new Date().toISOString();
    req.resolvedBy = actor;

    const t = this.timeouts.get(id);
    if (t) { clearTimeout(t); this.timeouts.delete(id); }

    if (decision === "approved") {
      if (scope === "session") {
        let sm = this.sessionScopes.get(req.sessionId);
        if (!sm) { sm = new Map(); this.sessionScopes.set(req.sessionId, sm); }
        sm.set(`${req.action}:${req.target}`, scope);
      } else if (scope === "always") {
        this.alwaysScopes.set(`${req.action}:${req.target}`, scope);
      }
    }

    this.onStatusChange?.(req);
    log.info(`Permission ${id} ${decision} by ${actor} (${scope})`);
    return req;
  }

  checkAutoApproval(sessionId: string, action: string, target: string): boolean {
    const key = `${action}:${target}`;
    if (this.alwaysScopes.has(key)) return true;
    const sm = this.sessionScopes.get(sessionId);
    if (sm && sm.has(key)) return true;
    return false;
  }

  cleanupSession(sessionId: string) {
    this.sessionScopes.delete(sessionId);
  }

  clear() {
    for (const t of this.timeouts.values()) clearTimeout(t);
    this.timeouts.clear();
    this.requests.clear();
    this.sessionScopes.clear();
  }
}
