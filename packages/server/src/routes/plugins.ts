import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import type { Handler } from "../router.ts";
import { ok, jsonResponse } from "../router.ts";
import { NotFoundError, WORKSPACE_CONFIG_FILE } from "@openwork/shared";
import type { PluginRef } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:plugins");

let getWsPath: ((id: string) => string | undefined) = () => undefined;

export function initPluginRoutes(gwp: (id: string) => string | undefined) {
  getWsPath = gwp;
}

function readConfig(wsId: string): { plugins: PluginRef[] } | null {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return null;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync(configFile)) return null;
  try {
    const config = JSON.parse(readFileSync(configFile, "utf-8"));
    return { plugins: config.plugins || [] };
  } catch { return null; }
}

function writeConfig(wsId: string, plugins: PluginRef[]): boolean {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return false;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  try {
    const raw = existsSync(configFile) ? readFileSync(configFile, "utf-8") : "{}";
    const config = JSON.parse(raw);
    config.plugins = plugins;
    writeFileSync(configFile, JSON.stringify(config, null, 2));
    log.info(`Plugins updated for workspace ${wsId}`);
    return true;
  } catch { return false; }
}

export const listPlugins: Handler = (_req, params) => {
  const data = readConfig(params.id);
  if (!data) throw new NotFoundError("Workspace", params.id);
  return ok(data.plugins);
};

export const updatePlugins: Handler = async (_req, params, body) => {
  const plugins = body as PluginRef[];
  if (!Array.isArray(plugins)) {
    return jsonResponse(400, { error: "Expected an array of plugins" });
  }
  if (!writeConfig(params.id, plugins)) {
    throw new NotFoundError("Workspace", params.id);
  }
  return ok(plugins);
};
