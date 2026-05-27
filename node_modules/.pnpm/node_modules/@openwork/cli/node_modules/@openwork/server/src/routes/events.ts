import type { Handler } from "../router.ts";
import { sseResponse } from "../router.ts";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:events");

interface SSEClient {
  id: string;
  workspaceId: string;
  controller: ReadableStreamDefaultController;
}

const clientsByWorkspace = new Map<string, SSEClient[]>();

export function createSSESubscription(workspaceId: string): ReadableStream {
  const clients: SSEClient[] = clientsByWorkspace.get(workspaceId) || [];

  return new ReadableStream({
    start(controller) {
      const client: SSEClient = { id: crypto.randomUUID(), workspaceId, controller };
      clients.push(client);
      clientsByWorkspace.set(workspaceId, clients);
      controller.enqueue(`data: ${JSON.stringify({ type: "connected", workspaceId })}\n\n`);
      log.info(`SSE client connected to workspace ${workspaceId}`);
    },
    cancel() {
      const idx = clients.findIndex(c => c.workspaceId === workspaceId);
      if (idx >= 0) clients.splice(idx, 1);
      if (clients.length === 0) clientsByWorkspace.delete(workspaceId);
      log.info(`SSE client disconnected from workspace ${workspaceId}`);
    },
  });
}

export function publishToWorkspace(workspaceId: string, event: unknown) {
  const clients = clientsByWorkspace.get(workspaceId);
  if (!clients) return;
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of clients) {
    try { client.controller.enqueue(data); } catch {}
  }
}

export function publishToAll(event: unknown) {
  for (const [wsId] of clientsByWorkspace) {
    publishToWorkspace(wsId, event);
  }
}

export const eventsHandler: Handler = (_req, params) => {
  const stream = createSSESubscription(params.id);
  return sseResponse(stream);
};
