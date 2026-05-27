import { writeSync, openSync, closeSync, mkdirSync as fsMkdirSync } from "fs";
import { join } from "path";
import type { LogEntry } from "@openwork/shared";
import { LOGS_DIR } from "@openwork/shared";

const levelOrder: Record<string, number> = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };
const minLevel = (process.env.OPENWORK_LOG_LEVEL || "DEBUG").toUpperCase();

let logFd: number | null = null;

export function initLogging(workspacePath: string) {
  const logDir = join(workspacePath, LOGS_DIR);
  try { mkdirSync(workspacePath); } catch {}
  try { mkdirSync(logDir); } catch {}
  const logFile = join(logDir, "openwork.log");
  if (logFd !== null) closeSync(logFd);
  logFd = openSync(logFile, "a");
}

export function log(entry: Omit<LogEntry, "ts">) {
  if ((levelOrder[entry.level] ?? 0) < (levelOrder[minLevel] ?? 0)) return;
  const ts = new Date().toISOString();
  const line: LogEntry = { ...entry, ts };
  const formatted = JSON.stringify(line) + "\n";
  process.stdout.write(formatted);
  if (logFd !== null) {
    try { writeSync(logFd, formatted); } catch {}
  }
}

export function createModuleLog(module: string) {
  return {
    debug: (msg: string, data?: unknown) => log({ level: "DEBUG", module, message: msg, data }),
    info: (msg: string, data?: unknown) => log({ level: "INFO", module, message: msg, data }),
    warn: (msg: string, data?: unknown) => log({ level: "WARN", module, message: msg, data }),
    error: (msg: string, data?: unknown) => log({ level: "ERROR", module, message: msg, data }),
  };
}

function mkdirSync(p: string) {
  try { fsMkdirSync(p, { recursive: true }); } catch {}
}
