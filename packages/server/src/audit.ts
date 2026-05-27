import { openSync, writeSync, closeSync, existsSync, mkdirSync, readFileSync, statSync } from "fs";
import { join } from "path";
import type { AuditEntry } from "@openwork/shared";
import { AUDIT_LOG_FILE, MAX_AUDIT_LINES } from "@openwork/shared";
import { createModuleLog } from "./log.ts";

const log = createModuleLog("audit");

export class AuditStore {
  private fd: number | null = null;
  private path: string;

  constructor(workspacePath: string) {
    const dir = join(workspacePath, ".opencode");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    this.path = join(dir, AUDIT_LOG_FILE);
    this.fd = openSync(this.path, "a");
    log.info("Audit store initialized");
  }

  append(entry: AuditEntry) {
    const line = JSON.stringify(entry) + "\n";
    if (this.fd !== null) {
      try { writeSync(this.fd, line); } catch {}
    }
  }

  read(limit = 50, offset = 0): AuditEntry[] {
    if (!existsSync(this.path)) return [];
    const content = readFileSync(this.path, "utf-8").trim();
    if (!content) return [];
    const lines = content.split("\n");
    const total = Math.min(lines.length, MAX_AUDIT_LINES);
    const start = Math.max(0, total - limit - offset);
    const end = total - offset;
    return lines.slice(Math.max(0, start), Math.max(0, end)).map((l) => JSON.parse(l));
  }

  close() {
    if (this.fd !== null) closeSync(this.fd);
  }
}
