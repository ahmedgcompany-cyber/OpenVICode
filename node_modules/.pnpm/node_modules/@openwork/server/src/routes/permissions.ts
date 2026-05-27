import type { Handler } from "../router.ts";
import { ok, jsonResponse } from "../router.ts";
import { NotFoundError } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:permissions");

interface PermissionQueueRef {
  get(id: string): unknown | undefined;
  resolve(id: string, decision: "approved" | "denied", scope: "once" | "session" | "always", actor: string): unknown | null;
  getPendingForSession(sessionId: string): unknown[];
}

let queue: PermissionQueueRef;

export function initPermissionRoutes(q: PermissionQueueRef) {
  queue = q;
}

export const listPendingPermissions: Handler = (_req, params) => {
  return jsonResponse(200, queue.getPendingForSession(params.sid));
};

export const resolvePermission: Handler = async (_req, params, body) => {
  const req = queue.get(params.pid);
  if (!req) throw new NotFoundError("Permission request", params.pid);

  const b = body as { decision?: string; scope?: string } | undefined;
  const decision = b?.decision === "approved" ? "approved" : "denied";
  const scope = (b?.scope === "session" ? "session" : b?.scope === "always" ? "always" : "once") as "once" | "session" | "always";
  const actor = "owner";

  const result = queue.resolve(params.pid, decision, scope, actor);
  if (!result) {
    return new Response(JSON.stringify({ error: "Permission already resolved" }), { status: 409, headers: { "Content-Type": "application/json" } });
  }

  log.info(`Permission ${params.pid} resolved: ${decision} (${scope})`);
  return ok(result);
};
