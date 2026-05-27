import { existsSync, readFileSync } from "fs";
import { join } from "path";
import type { SSEEvent, PermissionRequest } from "@openwork/shared";
import { WORKSPACE_CONFIG_FILE } from "@openwork/shared";
import { createModuleLog } from "../log.ts";
import { PermissionQueue } from "./permissions.ts";

const log = createModuleLog("engine");

export type StreamCallback = (event: SSEEvent) => void;
export type EventPublisher = (workspaceId: string, event: SSEEvent) => void;

interface OpenCodeSessionInfo {
  opencodeId: string;
  workspaceId: string;
  callback: StreamCallback | null;
}

export class OpenCodeEngine {
  private permissions: PermissionQueue;
  private activeSessionIds: string[] = [];
  private sessionMap = new Map<string, OpenCodeSessionInfo>();
  private publishFn: EventPublisher | null = null;

  private opencodeServer: { close(): void; url: string } | null = null;
  private opencodeClient: any = null;
  private opencodeClientConfig: { baseUrl: string; directory: string } | null = null;
  private eventStreamAborted = false;
  private mockMode = false;

  constructor(permissions: PermissionQueue) {
    this.permissions = permissions;
  }

  setEventPublisher(fn: EventPublisher) {
    this.publishFn = fn;
  }

  getActiveSessionIds() { return this.activeSessionIds; }

  getServerUrl(): string | null {
    return this.opencodeServer?.url ?? null;
  }

  async init(workspacePath?: string) {
    if (!workspacePath) {
      throw new Error("workspacePath is required to initialize OpenCode engine");
    }

    const { createOpencodeServer, createOpencodeClient } = await import("@opencode-ai/sdk");

    const sdkConfig = this.buildSdkConfig(workspacePath);
    if (sdkConfig) {
      log.info(`Using workspace providers: ${Object.keys(sdkConfig.provider || {}).join(", ")}`);
    }

    try {
      const server = await createOpencodeServer({ port: 0, config: sdkConfig });
      this.opencodeServer = server;
      this.opencodeClientConfig = { baseUrl: server.url, directory: workspacePath };
      this.opencodeClient = createOpencodeClient(this.opencodeClientConfig);
      this.startEventStream(workspacePath);
      log.info(`OpenCode engine initialized at ${server.url} with providers from config`);
    } catch (err) {
      this.mockMode = true;
      log.warn("OpenCode SDK init failed — falling back to mock engine", err);
    }
  }

  private buildSdkConfig(workspacePath: string): Record<string, unknown> | undefined {
    const configFile = join(workspacePath, ".opencode", WORKSPACE_CONFIG_FILE);
    if (!existsSync(configFile)) return undefined;

    try {
      const raw = readFileSync(configFile, "utf-8");
      const wsConfig = JSON.parse(raw);
      const providers: Array<{ name: string; provider: string; apiKey?: string; baseUrl?: string; model?: string; enabled?: boolean }> = wsConfig.providers || [];
      const enabled = providers.filter(p => p.enabled !== false);
      if (enabled.length === 0) return undefined;

      const providerConfig: Record<string, unknown> = {};
      let defaultModel: string | undefined;

      for (const p of enabled) {
        const key = p.provider;
        const entry: Record<string, unknown> = {};
        if (p.baseUrl) entry.api = p.baseUrl;
        if (p.apiKey) {
          entry.options = { apiKey: p.apiKey };
        }
        if (p.model) {
          entry.models = { [p.model]: { id: p.model } };
        }
        providerConfig[key] = entry;
        if (!defaultModel && p.model) {
          defaultModel = `${p.provider}/${p.model}`;
        }
      }

      const config: Record<string, unknown> = { provider: providerConfig };
      if (defaultModel) config.model = defaultModel;
      return config;
    } catch (err) {
      log.error("Failed to parse workspace config for providers", err);
      return undefined;
    }
  }

  private async startEventStream(workspacePath: string) {
    if (!this.opencodeClient) return;
    const subscribe = async () => {
      try {
        const result = await this.opencodeClient.global.event({});
        for await (const raw of result.stream) {
          if (this.eventStreamAborted) break;
          this.processOpenCodeEvent(raw as any);
        }
      } catch (err) {
        if (!this.eventStreamAborted) {
          log.error("OpenCode event stream ended unexpectedly", err);
        }
      }
    };
    subscribe();
  }

  private processOpenCodeEvent(event: any) {
    const payload = event.payload || event;
    const props = payload.properties || {};
    const sessionId = props.sessionID;

    let ourSessionId: string | undefined;
    for (const [ourId, info] of this.sessionMap) {
      if (info.opencodeId === sessionId) { ourSessionId = ourId; break; }
    }

    switch (payload.type) {
      case "message.part.updated": {
        const part = props.part;
        if (!part) break;
        const mapped = this.mapPartToSSE(part, props.delta);
        if (mapped && ourSessionId) {
          const info = this.sessionMap.get(ourSessionId);
          if (info?.callback) info.callback(mapped);
          if (this.publishFn && info) this.publishFn(info.workspaceId, mapped);
        }
        break;
      }
      case "permission.updated": {
        if (!ourSessionId) break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info) break;
        const permReq = this.permissions.create(
          ourSessionId, info.workspaceId,
          props.title || props.type || "tool_call",
          props.pattern || props.metadata?.target || "",
          props.title || "OpenCode requested permission"
        );
        const event: SSEEvent = {
          type: "permission",
          workspaceId: info.workspaceId,
          request: permReq,
        };
        if (info.callback) info.callback(event);
        if (this.publishFn) this.publishFn(info.workspaceId, event);
        break;
      }
      case "session.status": {
        if (!ourSessionId) break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info) break;
        const sse: SSEEvent = { type: "session_status", sessionId: ourSessionId, status: "active" };
        if (info.callback) info.callback(sse);
        if (this.publishFn) this.publishFn(info.workspaceId, sse);
        break;
      }
      case "session.updated": {
        const sInfo = props.info;
        if (!sInfo || !ourSessionId) break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info) break;
        if (sInfo.title) {
          const sse: SSEEvent = {
            type: "result",
            content: sInfo.summary
              ? `Session completed: +${sInfo.summary.additions}/-${sInfo.summary.deletions} across ${sInfo.summary.files} files`
              : `Session updated: ${sInfo.title}`
          };
          if (info.callback) info.callback(sse);
          if (this.publishFn) this.publishFn(info.workspaceId, sse);
        }
        break;
      }
      case "message.updated": {
        const msgInfo = props.info;
        if (msgInfo?.error && ourSessionId) {
          const info = this.sessionMap.get(ourSessionId);
          if (info) {
            const err = msgInfo.error;
            const errorMsg = err?.data?.message || err?.message || "Unknown error";
            const sse: SSEEvent = { type: "error", content: errorMsg };
            if (info.callback) info.callback(sse);
            if (this.publishFn) this.publishFn(info.workspaceId, sse);
            log.error("OpenCode message error", errorMsg);
          }
        }
        break;
      }
      case "session.idle": {
        if (!ourSessionId) break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info) break;
        const sse: SSEEvent = { type: "session_status", sessionId: ourSessionId, status: "completed" };
        if (info.callback) info.callback(sse);
        if (this.publishFn) this.publishFn(info.workspaceId, sse);
        break;
      }
      case "session.error": {
        const err = props.error;
        const errorMsg = err?.data?.message || err?.message || props.message || payload.message || "Unknown error";
        if (ourSessionId) {
          const info = this.sessionMap.get(ourSessionId);
          const sse: SSEEvent = { type: "error", content: errorMsg };
          if (info?.callback) info.callback(sse);
          if (info && this.publishFn) this.publishFn(info.workspaceId, sse);
        }
        log.error("OpenCode engine error", errorMsg);
        break;
      }
      default: {
        if (payload.type && typeof payload.type === "string" && !payload.type.startsWith("message") && payload.type !== "ping") {
          log.debug("Unhandled OpenCode event type", payload.type);
        }
        break;
      }
    }
  }

  private mapPartToSSE(part: any, delta?: string): SSEEvent | null {
    switch (part.type) {
      case "text":
        return { type: delta ? "thought" : "result", content: delta || part.text };
      case "tool": {
        const state = part.state || {};
        const ev: SSEEvent = {
          type: "tool_call",
          tool: part.tool,
          args: state.input || {},
        };
        if (state.status === "completed" && state.output) {
          (ev as any).result = state.output;
        }
        return ev;
      }
      case "step-start":
        return { type: "step", label: part.snapshot || "Processing", status: "start" };
      case "step-finish":
        return { type: "step", label: part.reason || "Processing", status: "complete" };
      case "reasoning":
        return { type: "thought", content: delta || part.text };
      default:
        return null;
    }
  }

  async startSession(sessionId: string, workspaceId: string): Promise<SSEEvent[]> {
    this.activeSessionIds.push(sessionId);

    if (this.mockMode || !this.opencodeClient || !this.opencodeClientConfig) {
      this.sessionMap.set(sessionId, {
        opencodeId: `mock-${sessionId}`,
        workspaceId,
        callback: null,
      });
      log.info(`Mock session started: ${sessionId}`);
      return [{ type: "session_status", sessionId, status: "active" }];
    }

    try {
      const res = await this.opencodeClient.session.create({
        query: { directory: this.opencodeClientConfig.directory },
      });
      const ocSessionId = res.data?.id || res.id;
      this.sessionMap.set(sessionId, {
        opencodeId: ocSessionId,
        workspaceId,
        callback: null,
      });
      log.info(`OpenCode session created: ${ocSessionId} for our session ${sessionId}`);
    } catch (err) {
      log.error("Failed to create OpenCode session", err);
      throw err;
    }

    return [{ type: "session_status", sessionId, status: "active" }];
  }

  async processPrompt(prompt: string, onEvent: StreamCallback): Promise<void> {
    const sessionId = this.activeSessionIds[this.activeSessionIds.length - 1];
    if (!sessionId) return;

    const info = this.sessionMap.get(sessionId);
    if (!info) {
      log.error(`No active session found for prompt`);
      return;
    }

    if (this.mockMode || !this.opencodeClient || !this.opencodeClientConfig) {
      log.info(`Mock engine processing prompt: "${prompt.substring(0, 80)}..."`);
      info.callback = onEvent;
      await this.mockProcessPrompt(prompt, sessionId, info.workspaceId, onEvent);
      return;
    }

    info.callback = onEvent;

    try {
      await this.opencodeClient.session.promptAsync({
        path: { id: info.opencodeId },
        body: { parts: [{ type: "text", text: prompt }] },
        query: { directory: this.opencodeClientConfig.directory },
      });
      log.info(`Prompt sent to OpenCode session ${info.opencodeId}`);
    } catch (err) {
      log.error("OpenCode prompt failed", err);
      throw err;
    }
  }

  private async mockProcessPrompt(prompt: string, sessionId: string, workspaceId: string, onEvent: StreamCallback) {
    const emit = (event: SSEEvent) => {
      onEvent(event);
      if (this.publishFn) this.publishFn(workspaceId, event);
    };

    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

    emit({ type: "session_status", sessionId, status: "active" });
    await sleep(200);
    emit({ type: "step", label: "Analyzing request", status: "start" });
    await sleep(400);
    emit({ type: "thought", content: `Processing your request: "${prompt.substring(0, 120)}"` });
    await sleep(300);
    emit({ type: "step", label: "Analysis complete", status: "complete" });
    await sleep(200);
    emit({ type: "result", content: `Mock response: received "${prompt}"` });
    await sleep(100);
    emit({ type: "session_status", sessionId, status: "completed" });
    log.info(`Mock prompt completed for session ${sessionId}`);
  }

  async endSession(sessionId?: string) {
    if (sessionId) {
      this.activeSessionIds = this.activeSessionIds.filter(id => id !== sessionId);
      this.sessionMap.delete(sessionId);
    }
  }

  async dispose() {
    this.eventStreamAborted = true;
    this.activeSessionIds = [];
    this.sessionMap.clear();
    if (this.opencodeServer) {
      try { this.opencodeServer.close(); } catch {}
      this.opencodeServer = null;
    }
    this.opencodeClient = null;
    log.info("Engine disposed");
  }
}
