import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import type { Handler } from "../router.ts";
import { ok, jsonResponse } from "../router.ts";
import { NotFoundError, WORKSPACE_CONFIG_FILE } from "@openwork/shared";
import type { MCPRef } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:mcp");

let getWsPath: ((id: string) => string | undefined) = () => undefined;

export function initMCPRoutes(gwp: (id: string) => string | undefined) {
  getWsPath = gwp;
}

function readConfig(wsId: string): { mcpConnectors: MCPRef[] } | null {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return null;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync(configFile)) return null;
  try {
    const config = JSON.parse(readFileSync(configFile, "utf-8"));
    return { mcpConnectors: config.mcpConnectors || [] };
  } catch { return null; }
}

function writeConfig(wsId: string, mcpConnectors: MCPRef[]): boolean {
  const wsPath = getWsPath(wsId);
  if (!wsPath) return false;
  const configFile = join(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  try {
    const raw = existsSync(configFile) ? readFileSync(configFile, "utf-8") : "{}";
    const config = JSON.parse(raw);
    config.mcpConnectors = mcpConnectors;
    writeFileSync(configFile, JSON.stringify(config, null, 2));
    log.info(`MCP connectors updated for workspace ${wsId}`);
    return true;
  } catch { return false; }
}

export const listMCP: Handler = (_req, params) => {
  const data = readConfig(params.id);
  if (!data) throw new NotFoundError("Workspace", params.id);
  return ok(data.mcpConnectors);
};

export const updateMCP: Handler = async (_req, params, body) => {
  const connectors = body as MCPRef[];
  if (!Array.isArray(connectors)) {
    return jsonResponse(400, { error: "Expected an array of MCP connectors" });
  }
  if (!writeConfig(params.id, connectors)) {
    throw new NotFoundError("Workspace", params.id);
  }
  return ok(connectors);
};
