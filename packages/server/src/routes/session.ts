import type { Handler } from "../router.ts";
import { ok, created } from "../router.ts";
import { NotFoundError, ForbiddenError } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:session");

interface SessionStoreRef {
  create(workspaceId: string): { id: string; workspaceId: string; status: string; createdAt: string; tokenCount: number; cost: number; model: string };
  list(workspaceId: string): unknown[];
  get(id: string): unknown | null;
}

type WorkspaceValidator = (id: string) => boolean;
type EngineStarter = (sessionId: string, workspaceId: string) => Promise<void>;

let store: SessionStoreRef;
let validateWorkspace: WorkspaceValidator = () => true;
let startEngine: EngineStarter = async () => {};

export function initSessionRoutes(s: SessionStoreRef, wsValidator?: WorkspaceValidator, engineStarter?: EngineStarter) {
  store = s;
  if (wsValidator) validateWorkspace = wsValidator;
  if (engineStarter) startEngine = engineStarter;
}

export const listSessions: Handler = (_req, params) => {
  if (!validateWorkspace(params.id)) throw new NotFoundError("Workspace", params.id);
  return ok(store.list(params.id));
};

export const createSession: Handler = async (_req, params) => {
  if (!validateWorkspace(params.id)) throw new NotFoundError("Workspace", params.id);
  const session = store.create(params.id);
  await startEngine(session.id, params.id);
  log.info(`Session created: ${session.id} in workspace ${params.id}`);
  return created(session);
};

export const getSession: Handler = (_req, params) => {
  const session = store.get(params.sid);
  if (!session) throw new NotFoundError("Session", params.sid);
  return ok(session);
};
