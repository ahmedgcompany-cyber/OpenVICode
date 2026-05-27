import type { WorkspaceConfig, ApprovalMode, TokenScope } from "./types.ts";

export function validateApprovalMode(v: unknown): v is ApprovalMode {
  return v === "manual" || v === "auto";
}

export function validateTokenScope(v: unknown): v is TokenScope {
  return v === "owner" || v === "collaborator" || v === "viewer";
}

export function validateWorkspaceConfig(v: unknown): v is WorkspaceConfig {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    c.version === 1 &&
    (c.approval === "manual" || c.approval === "auto") &&
    Array.isArray(c.skills) &&
    Array.isArray(c.plugins) &&
    Array.isArray(c.mcpConnectors) &&
    Array.isArray(c.commands)
  );
}
