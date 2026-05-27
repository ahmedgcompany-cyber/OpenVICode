#!/usr/bin/env bun
import { startServer } from "@openwork/server";

const args = process.argv.slice(2);
const flags: Record<string, string> = {};

for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith("--")) {
    const key = args[i].slice(2);
    const val = args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : "true";
    flags[key] = val;
    if (val !== "true") i++;
  }
}

const workspacePath = flags.workspace || process.cwd();
const port = parseInt(flags.port || "4096", 10);

console.log(`OpenVICode CLI starting...`);
console.log(`  Workspace: ${workspacePath}`);
console.log(`  Approval:  ${flags.approval || "manual"}`);
console.log(`  Port:      ${port}`);

process.env.OPENWORK_WORKSPACE = workspacePath;
process.env.OPENWORK_LOG_LEVEL = "INFO";
process.env.PORT = String(port);

startServer({ workspacePath, port }).catch((err) => {
  console.error("Server error:", err);
  process.exit(1);
});
