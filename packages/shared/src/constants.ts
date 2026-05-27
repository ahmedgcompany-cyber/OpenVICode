export const DEFAULT_PORT = 4096;
export const PORT_RANGE = 10;

export const PERMISSION_TIMEOUT_MS = 30000;

export const AUDIT_LOG_FILE = "audit.jsonl";
export const WORKSPACE_CONFIG_FILE = "openwork.json";
export const WORKSPACE_DIR = ".opencode";
export const SKILLS_DIR = ".opencode/skills";
export const LOGS_DIR = ".opencode/logs";

export const LOG_LEVELS = ["DEBUG", "INFO", "WARN", "ERROR"] as const;

export const MAX_AUDIT_LINES = 10000;
export const MAX_LOG_FILE_SIZE = 10 * 1024 * 1024;
export const LOG_FILE_COUNT = 3;

export const TOKEN_BYTES = 32;
