import type { Handler } from "../router.ts";
import { ok } from "../router.ts";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:audit");

interface AuditRef {
  read(limit?: number, offset?: number): unknown[];
}

let auditStore: AuditRef;

export function initAuditRoutes(s: AuditRef) {
  auditStore = s;
}

export const getAudit: Handler = (req, _params) => {
  const url = new URL(req.url);
  const limit = parseInt(url.searchParams.get("limit") || "50", 10);
  const offset = parseInt(url.searchParams.get("offset") || "0", 10);
  return ok(auditStore.read(limit, offset));
};
