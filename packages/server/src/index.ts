import { existsSync, mkdirSync } from "fs";
import { join } from "path";
import { DEFAULT_PORT } from "@openwork/shared";
import { Router, jsonResponse } from "./router.ts";
import { initLogging, createModuleLog } from "./log.ts";
import { initAuth, getOwnerToken } from "./auth.ts";
import { SessionStore } from "./store.ts";
import { AuditStore } from "./audit.ts";
import { ConfigWatcher } from "./watcher.ts";
import { PermissionQueue } from "./engine/permissions.ts";
import { OpenCodeEngine } from "./engine/opencode.ts";
import { publishToWorkspace, publishToAll } from "./routes/events.ts";
import { healthHandler } from "./routes/health.ts";
import { listWorkspaces, createWorkspace, getWorkspaceStatus, loadExistingWorkspace, hasWorkspace, getWorkspacePath as lookupWorkspacePath } from "./routes/workspace.ts";
import { initSessionRoutes, listSessions, createSession, getSession } from "./routes/session.ts";
import { createSkillsHandler } from "./routes/skills.ts";
import { listPlugins, updatePlugins, initPluginRoutes } from "./routes/plugins.ts";
import { listMCP, updateMCP, initMCPRoutes } from "./routes/mcp.ts";
import { initCommandsRoutes, sendCommand } from "./routes/commands.ts";
import { initProviderRoutes, listProviders, updateProviders } from "./routes/providers.ts";
import { eventsHandler } from "./routes/events.ts";
import { initAuditRoutes, getAudit } from "./routes/audit.ts";
import { initPermissionRoutes, resolvePermission, listPendingPermissions } from "./routes/permissions.ts";

const log = createModuleLog("server");

export interface ServerOptions {
  workspacePath?: string;
  port?: number;
}

export async function startServer(options: ServerOptions = {}) {
  const workspacePath = options.workspacePath || process.cwd();
  const port = options.port || DEFAULT_PORT;

  if (!existsSync(join(workspacePath, ".opencode"))) {
    mkdirSync(join(workspacePath, ".opencode"), { recursive: true });
  }

  initLogging(workspacePath);
  initAuth(workspacePath);

  const sessionStore = new SessionStore(workspacePath);
  const auditStore = new AuditStore(workspacePath);
  const configWatcher = new ConfigWatcher();
  const permissionQueue = new PermissionQueue();
  const engine = new OpenCodeEngine(permissionQueue);
  engine.setEventPublisher((wsId, event) => publishToWorkspace(wsId, event));
  initSessionRoutes(sessionStore, hasWorkspace, (sessionId, wsId) => engine.startSession(sessionId, wsId));
  initAuditRoutes(auditStore);
  initCommandsRoutes(engine, { publish: (wsId, event) => publishToWorkspace(wsId, event) });
  initPermissionRoutes(permissionQueue);

  const getWorkspacePath = (id: string): string | undefined => {
    return lookupWorkspacePath(id) || workspacePath;
  };

  initMCPRoutes(getWorkspacePath);
  initPluginRoutes(getWorkspacePath);
  initProviderRoutes(getWorkspacePath);

  await engine.init(workspacePath);
  loadExistingWorkspace(workspacePath);
  configWatcher.start(workspacePath);

  configWatcher.onReload((reason) => {
    publishToAll({ type: "reload_required", reason });
  });

  permissionQueue.onNewRequestCallback((req) => {
    publishToWorkspace(req.workspaceId, {
      type: "permission",
      workspaceId: req.workspaceId,
      request: req,
    });
  });

  permissionQueue.onStatusChangeCallback((req) => {
    publishToWorkspace(req.workspaceId, {
      type: "permission",
      workspaceId: req.workspaceId,
      request: { ...req, status: req.status },
    });
    auditStore.append({
      timestamp: new Date().toISOString(),
      actor: req.resolvedBy || "system",
      action: `permission_${req.status}`,
      target: `${req.action}:${req.target}`,
      detail: `Scope: ${req.scope}, Reason: ${req.reason}`,
      sessionId: req.sessionId,
      workspaceId: req.workspaceId,
    });
  });

  const skills = createSkillsHandler(getWorkspacePath);
  const router = new Router();

  router.get("/health", healthHandler);
  router.get("/workspace", listWorkspaces);
  router.post("/workspace", createWorkspace, "owner");
  router.get("/workspace/:id/status", getWorkspaceStatus);
  router.get("/workspace/:id/sessions", listSessions);
  router.post("/workspace/:id/sessions", createSession, "owner");
  router.get("/workspace/:id/session/:sid", getSession);
  router.get("/workspace/:id/skills", skills.listSkills);
  router.put("/workspace/:id/skills/:name", skills.writeSkill, "owner");
  router.delete("/workspace/:id/skills/:name", skills.deleteSkill, "owner");
  router.get("/workspace/:id/plugins", listPlugins);
  router.put("/workspace/:id/plugins", updatePlugins, "owner");
  router.get("/workspace/:id/mcp", listMCP);
  router.put("/workspace/:id/mcp", updateMCP, "owner");
  router.get("/workspace/:id/providers", listProviders);
  router.put("/workspace/:id/providers", updateProviders, "owner");
  router.post("/workspace/:id/commands", sendCommand, "collaborator");
  router.get("/workspace/:id/events", eventsHandler);
  router.get("/workspace/:id/audit", getAudit);
  router.get("/workspace/:id/permissions/pending/:sid", listPendingPermissions, "owner");
  router.post("/workspace/:id/permissions/:pid", resolvePermission, "owner");
  router.post("/workspace/:id/reload", async () => {
    if (configWatcher.isReloadRequired() || configWatcher.isDeferred()) {
      const activeIds = engine.getActiveSessionIds();
      await engine.dispose();
      configWatcher.resetReload();
      await engine.init(workspacePath);
      log.info(`Hot reload complete`);
      publishToAll({ type: "session_status", sessionId: "", status: "active" });
      return jsonResponse(200, { status: "reloaded", sessionsResumed: activeIds.length });
    }
    return jsonResponse(200, { status: "no_reload_needed" });
  });

  const server = Bun.serve({
    port,
    fetch: (req) => router.dispatch(req),
  });

  const ownerToken = getOwnerToken();
  log.info(`Server started on http://localhost:${server.port}`);
  log.info(`Owner token (save this): ${ownerToken}`);

  if (process.env.OPENWORK_PRINT_TOKEN) {
    console.log(`OPENWORK_TOKEN=${ownerToken}`);
  }

  return { server, sessionStore, auditStore, configWatcher, engine, permissionQueue, ownerToken };
}

if (import.meta.main) {
  const port = parseInt(process.env.PORT || String(DEFAULT_PORT), 10);
  const wsPath = process.env.OPENWORK_WORKSPACE || process.cwd();
  startServer({ workspacePath: wsPath, port }).catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
