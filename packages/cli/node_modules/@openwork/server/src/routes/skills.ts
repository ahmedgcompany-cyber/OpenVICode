import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, unlinkSync } from "fs";
import { join } from "path";
import type { Handler } from "../router.ts";
import { ok } from "../router.ts";
import { NotFoundError, SKILLS_DIR } from "@openwork/shared";
import { createModuleLog } from "../log.ts";

const log = createModuleLog("routes:skills");

function getSkillsDir(workspacePath: string): string {
  const dir = join(workspacePath, SKILLS_DIR);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return dir;
}

export function createSkillsHandler(getWorkspacePath: (id: string) => string | undefined) {
  const listSkills: Handler = (_req, params) => {
    const wsPath = getWorkspacePath(params.id);
    if (!wsPath) throw new NotFoundError("Workspace", params.id);
    const dir = getSkillsDir(wsPath);
    const files = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(".md")) : [];
    const skills = files.map(f => ({
      name: f.replace(/\.md$/, ""),
      path: join(dir, f),
      enabled: true,
    }));
    return ok(skills);
  };

  const writeSkill: Handler = async (_req, params, body) => {
    const wsPath = getWorkspacePath(params.id);
    if (!wsPath) throw new NotFoundError("Workspace", params.id);
    const b = body as { content?: string } | undefined;
    if (!b?.content) {
      return new Response(JSON.stringify({ error: "content is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }
    const dir = getSkillsDir(wsPath);
    const filePath = join(dir, `${params.name}.md`);
    writeFileSync(filePath, b.content);
    log.info(`Skill written: ${params.name}`);
    return ok({ name: params.name, path: filePath });
  };

  const deleteSkill: Handler = (_req, params) => {
    const wsPath = getWorkspacePath(params.id);
    if (!wsPath) throw new NotFoundError("Workspace", params.id);
    const dir = getSkillsDir(wsPath);
    const filePath = join(dir, `${params.name}.md`);
    if (!existsSync(filePath)) throw new NotFoundError("Skill", params.name);
    unlinkSync(filePath);
    log.info(`Skill deleted: ${params.name}`);
    return ok({ deleted: params.name });
  };

  return { listSkills, writeSkill, deleteSkill };
}
