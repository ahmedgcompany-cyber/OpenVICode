import type { Handler } from "../router.ts";
import { ok } from "../router.ts";
import { NotFoundError } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:commands");

interface EngineRef {
  processPrompt(prompt: string, onEvent: (event: unknown) => void): Promise<void>;
}

interface EventBusRef {
  publish(workspaceId: string, event: unknown): void;
}

let engine: EngineRef;
let eventBus: EventBusRef;
let sessionMap = new Map<string, string>(); // sessionId -> workspaceId

export function initCommandsRoutes(e: EngineRef, eb: EventBusRef) {
  engine = e;
  eventBus = eb;
}

export function registerSessionMapping(sessionId: string, workspaceId: string) {
  sessionMap.set(sessionId, workspaceId);
}

export const sendCommand: Handler = async (_req, params, body) => {
  const b = body as { prompt?: string; sessionId?: string } | undefined;
  if (!b?.prompt) {
    return new Response(JSON.stringify({ error: "prompt is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
  }

  const sessionId = b.sessionId || "new";
  const wsId = params.id;

  if (sessionId !== "new") {
    sessionMap.set(sessionId, wsId);
  }

  log.info(`Command received in workspace ${wsId}, session ${sessionId}`);

  engine.processPrompt(b.prompt, (event) => {
    eventBus.publish(wsId, event);
  });

  return ok({ sessionId, status: "processing" });
};
