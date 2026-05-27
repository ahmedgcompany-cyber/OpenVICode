import { Database } from "bun:sqlite";
import { join } from "path";
import type { Session, SessionStatus } from "@openwork/shared";
import { createModuleLog } from "./log.ts";

const log = createModuleLog("store");

export class SessionStore {
  private db: Database;

  constructor(workspacePath: string) {
    const dbPath = join(workspacePath, ".opencode", "sessions.db");
    this.db = new Database(dbPath);
    this.db.run(`CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'idle',
      created_at TEXT NOT NULL,
      token_count INTEGER NOT NULL DEFAULT 0,
      cost REAL NOT NULL DEFAULT 0,
      model TEXT NOT NULL DEFAULT 'mock'
    )`);
    log.info("Session store initialized");
  }

  create(workspaceId: string): Session {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.db.run(
      "INSERT INTO sessions (id, workspace_id, status, created_at, token_count, cost, model) VALUES (?, ?, 'active', ?, 0, 0, 'mock')",
      [id, workspaceId, now]
    );
    return { id, workspaceId, status: "active", createdAt: now, tokenCount: 0, cost: 0, model: "mock" };
  }

  list(workspaceId: string): Session[] {
    const rows = this.db.query("SELECT * FROM sessions WHERE workspace_id = ? ORDER BY created_at DESC").all(workspaceId) as Record<string, unknown>[];
    return rows.map(this.mapRow);
  }

  get(id: string): Session | null {
    const row = this.db.query("SELECT * FROM sessions WHERE id = ?").get(id) as Record<string, unknown> | undefined;
    return row ? this.mapRow(row) : null;
  }

  updateStatus(id: string, status: SessionStatus) {
    this.db.run("UPDATE sessions SET status = ? WHERE id = ?", [status, id]);
  }

  updateUsage(id: string, tokenCount: number, cost: number) {
    this.db.run("UPDATE sessions SET token_count = token_count + ?, cost = cost + ? WHERE id = ?", [tokenCount, cost, id]);
  }

  close() {
    this.db.close();
  }

  private mapRow(row: Record<string, unknown>): Session {
    return {
      id: row.id as string,
      workspaceId: row.workspace_id as string,
      status: row.status as SessionStatus,
      createdAt: row.created_at as string,
      tokenCount: row.token_count as number,
      cost: row.cost as number,
      model: row.model as string,
    };
  }
}
