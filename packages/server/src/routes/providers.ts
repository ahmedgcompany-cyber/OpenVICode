import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import type { Handler } from "../router.ts";
import { ok, jsonResponse } from "../router.ts";
import { NotFoundError, WORKSPACE_CONFIG_FILE } from "@openwork/shared";
import type { ProviderRef } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:providers");

let getWsPath: ((id: string) => string | undefined) = () => undefined;

export function initProviderRoutes(gwp: (id: string) => string | undefined) {
  getWsPath = gwp;
}

function readConfig(wsId: string): { providers: ProviderRef[] } | null {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return null;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync(configFile)) return null;
  try {
    const config = JSON.parse(readFileSync(configFile, "utf-8"));
    return { providers: config.providers || [] };
  } catch { return null; }
}

function writeConfig(wsId: string, providers: ProviderRef[]): boolean {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return false;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  try {
    const raw = existsSync(configFile) ? readFileSync(configFile, "utf-8") : "{}";
    const config = JSON.parse(raw);
    config.providers = providers;
    writeFileSync(configFile, JSON.stringify(config, null, 2));
    log.info(`Providers updated for workspace ${wsId}`);
    return true;
  } catch { return false; }
}

export const listProviders: Handler = (_req, params) => {
  const data = readConfig(params.id);
  if (!data) throw new NotFoundError("Workspace", params.id);
  return ok(data.providers);
};

export const updateProviders: Handler = async (_req, params, body) => {
  const providers = body as ProviderRef[];
  if (!Array.isArray(providers)) {
    return jsonResponse(400, { error: "Expected an array of providers" });
  }
  if (!writeConfig(params.id, providers)) {
    throw new NotFoundError("Workspace", params.id);
  }
  return ok(providers);
};
