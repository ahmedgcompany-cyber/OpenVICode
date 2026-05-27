import { randomBytes } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import type { TokenScope } from "@openwork/shared";
import { TOKEN_BYTES, ForbiddenError, AuthError } from "@openwork/shared";
import { createModuleLog } from "./log.ts";

const log = createModuleLog("auth");

interface StoredToken {
  token: string;
  scope: TokenScope;
  label: string;
}

const tokens: StoredToken[] = [];

function loadTokens(path: string) {
  const file = join(path, ".opencode", "auth.json");
  if (existsSync(file)) {
    try {
      const data = JSON.parse(readFileSync(file, "utf-8"));
      if (Array.isArray(data)) tokens.push(...data);
    } catch (e) {
      log.warn("Failed to load auth tokens", e);
    }
  }
}

function saveTokens(path: string) {
  const dir = join(path, ".opencode");
  try { writeFileSync(join(dir, "auth.json"), JSON.stringify(tokens, null, 2)); } catch {}
}

export function initAuth(workspacePath: string) {
  loadTokens(workspacePath);
  if (tokens.length === 0) {
    const ownerToken = randomBytes(TOKEN_BYTES).toString("hex");
    tokens.push({ token: ownerToken, scope: "owner", label: "auto-generated" });
    saveTokens(workspacePath);
    log.info(`Owner token generated`);
  }
}

export function getOwnerToken(): string {
  const t = tokens.find((t) => t.scope === "owner");
  return t?.token ?? "";
}

export function verifyToken(authHeader: string | null): TokenScope {
  if (!authHeader) throw new AuthError("Missing authorization header");
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
  const stored = tokens.find((t) => t.token === token);
  if (!stored) throw new AuthError("Invalid token");
  return stored.scope;
}

const scopeHierarchy: Record<TokenScope, number> = { viewer: 0, collaborator: 1, owner: 2 };

export function requireScope(scope: TokenScope, minimum: TokenScope) {
  if (scopeHierarchy[scope] < scopeHierarchy[minimum]) {
    throw new ForbiddenError(`Scope '${scope}' cannot perform this action (requires '${minimum}')`);
  }
}

export function getAllTokens(): { label: string; scope: TokenScope }[] {
  return tokens.map((t) => ({ label: t.label, scope: t.scope }));
}
