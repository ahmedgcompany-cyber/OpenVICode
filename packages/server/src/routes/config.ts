import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import type { Handler } from "../router.ts";
import { ok } from "../router.ts";
import { NotFoundError, WORKSPACE_CONFIG_FILE } from "@openwork/shared";
import type { WorkspaceConfig } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:config");

let getWsPath: ((id: string) => string | undefined) = () => undefined;

export function initConfigRoutes(gwp: (id: string) => string | undefined) {
  getWsPath = gwp;
}

function readConfigRaw(wsId: string): Record<string, unknown> | null {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return null;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync(configFile)) return null;
  try {
    return JSON.parse(readFileSync(configFile, "utf-8"));
  } catch { return null; }
}

function writeConfigRaw(wsId: string, data: Record<string, unknown>): boolean {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return false;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  try {
    writeFileSync(configFile, JSON.stringify(data, null, 2));
    log.info(`Config saved for workspace ${wsId}`);
    return true;
  } catch { return false; }
}

export const getConfig: Handler = (_req, params) => {
  const raw = readConfigRaw(params.id);
  if (!raw) throw new NotFoundError("Workspace", params.id);
  return ok(raw);
};

export const updateConfig: Handler = async (_req, params, body) => {
  const wsPath = getWsPath(params.id);
  if (!wsPath) throw new NotFoundError("Workspace", params.id);
  const existing = readConfigRaw(params.id) || {};
  const merged = { ...existing, ...(body as Record<string, unknown>) };
  if (!writeConfigRaw(params.id, merged)) {
    throw new NotFoundError("Workspace", params.id);
  }
  return ok(merged);
};
