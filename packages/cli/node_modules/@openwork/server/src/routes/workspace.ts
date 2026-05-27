import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { Handler } from "../router.ts";
import { ok, created } from "../router.ts";
import { NotFoundError, ConflictError, WORKSPACE_CONFIG_FILE } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:workspace");

interface WorkspaceEntry {
  path: string;
  approvalMode: string;
  createdAt: string;
}

const workspaces = new Map<string, WorkspaceEntry>();

function idFromPath(wsPath: string): string {
  let hash = 0;
  for (let i = 0; i < wsPath.length; i++) {
    const ch = wsPath.charCodeAt(i);
    hash = ((hash << 5) - hash) + ch;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).slice(0, 8);
}

export function hasWorkspace(id: string): boolean {
  return workspaces.has(id);
}

export function getWorkspacePath(id: string): string | undefined {
  return workspaces.get(id)?.path;
}

export function loadExistingWorkspace(wsPath: string): string | null {
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync(configFile)) return null;

  try {
    const raw = readFileSync(configFile, "utf-8");
    const config = JSON.parse(raw);
    const id = idFromPath(wsPath);
    workspaces.set(id, {
      path: wsPath,
      approvalMode: config.approval || "manual",
      createdAt: new Date().toISOString(),
    });
    log.info(`Loaded existing workspace: ${id} at ${wsPath}`);
    return id;
  } catch (e) {
    log.warn(`Failed to load existing workspace at ${wsPath}`, e);
    return null;
  }
}

export const listWorkspaces: Handler = () => {
  return ok(Array.from(workspaces.entries()).map(([id, w]) => ({ id, ...w })));
};

export const createWorkspace: Handler = async (_req, _params, body) => {
  const b = body as { path?: string; approval?: string } | undefined;
  if (!b?.path) {
    return new Response(JSON.stringify({ error: "path is required" }), {
      status: 400, headers: { "Content-Type": "application/json" },
    });
  }

  const wsPath = b.path;
  const configDir = join(wsPath, ".opencode");
  const configFile = join(configDir, WORKSPACE_CONFIG_FILE);

  if (!existsSync(configDir)) mkdirSync(configDir, { recursive: true });

  if (existsSync(configFile)) {
    const existingId = idFromPath(wsPath);
    if (workspaces.has(existingId)) {
      return ok({ id: existingId, path: wsPath, config: JSON.parse(readFileSync(configFile, "utf-8")) });
    }
    const raw = readFileSync(configFile, "utf-8");
    const config = JSON.parse(raw);
    workspaces.set(existingId, { path: wsPath, approvalMode: config.approval || "manual", createdAt: new Date().toISOString() });
    return ok({ id: existingId, path: wsPath, config });
  }

  const id = idFromPath(wsPath);
  const config = {
    version: 1,
    approval: b.approval || "manual",
    skills: [],
    plugins: [],
    mcpConnectors: [],
    commands: [],
  };

  writeFileSync(configFile, JSON.stringify(config, null, 2));
  workspaces.set(id, { path: wsPath, approvalMode: config.approval, createdAt: new Date().toISOString() });
  log.info(`Workspace created: ${id} at ${wsPath}`);
  return created({ id, path: wsPath, config });
};

export const getWorkspaceStatus: Handler = (_req, params) => {
  const ws = workspaces.get(params.id);
  if (!ws) throw new NotFoundError("Workspace", params.id);
  const configFile = join(ws.path, ".opencode", WORKSPACE_CONFIG_FILE);
  let config = {};
  if (existsSync(configFile)) {
    try { config = JSON.parse(readFileSync(configFile, "utf-8")); } catch {}
  }
  return ok({ id: params.id, path: ws.path, status: "active", config });
};
