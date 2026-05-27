#!/usr/bin/env node
// OpenVICode E2E Verification Script
// Tests the full flow: health → workspace → session → command → permission → audit

const BASE = process.env.OPENWORK_BASE || "http://localhost:4096";
const TOKEN = process.env.OPENWORK_TOKEN || "";
const WORKSPACE_PATH = process.env.OPENWORK_WORKSPACE || process.cwd();

const h = { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" };
const ok = [];
const fail = [];

async function check(label, fn) {
  try {
    const result = await fn();
    ok.push({ label, result });
    console.log(`  ✅ ${label}`);
  } catch (err) {
    fail.push({ label, error: err.message });
    console.log(`  ❌ ${label}: ${err.message}`);
  }
}

function req(path, opts = {}) {
  return fetch(`${BASE}${path}`, { headers: h, ...opts }).then(async (r) => {
    if (!r.ok) {
      const body = await r.text();
      throw new Error(`HTTP ${r.status}: ${body.slice(0, 200)}`);
    }
    return r.json();
  });
}

async function main() {
  console.log(`\nOpenVICode E2E Check`);
  console.log(`  Base: ${BASE}\n`);

  // 1. Health
  await check("Health endpoint", () =>
    req("/health").then((r) => {
      if (r.status !== "ok") throw new Error(`Expected ok, got ${r.status}`);
      return r;
    })
  );

  // 2. Create workspace
  let wsId;
  await check("Create workspace", async () => {
    const r = await req("/workspace", {
      method: "POST",
      body: JSON.stringify({ path: WORKSPACE_PATH, approval: "manual" }),
    });
    wsId = r.id;
    if (!wsId) throw new Error("No workspace ID returned");
    return r;
  });

  // 3. Workspace status
  await check("Workspace status", () =>
    req(`/workspace/${wsId}/status`).then((r) => {
      if (!r.id) throw new Error("No workspace data");
      return r;
    })
  );

  // 4. Create session
  let sessionId;
  await check("Create session", async () => {
    const r = await req(`/workspace/${wsId}/sessions`, { method: "POST", body: "{}" });
    sessionId = r.id;
    if (!sessionId) throw new Error("No session ID");
    return r;
  });

  // 5. List sessions
  await check("List sessions", () =>
    req(`/workspace/${wsId}/sessions`).then((r) => {
      if (!Array.isArray(r)) throw new Error("Expected array");
      if (r.length === 0) throw new Error("Expected at least one session");
      return r;
    })
  );

  // 6. Get session
  await check("Get session", () =>
    req(`/workspace/${wsId}/session/${sessionId}`).then((r) => {
      if (r.id !== sessionId) throw new Error("Session ID mismatch");
      return r;
    })
  );

  // 7. Send command
  await check("Send command (triggers permission)", () =>
    req(`/workspace/${wsId}/commands`, {
      method: "POST",
      body: JSON.stringify({ prompt: "read the file", sessionId }),
    }).then((r) => {
      if (r.status !== "processing") throw new Error("Expected processing status");
      return r;
    })
  );

  // Wait for permission to be created
  await new Promise((r) => setTimeout(r, 2000));

  // 8. List pending permissions
  let permId;
  await check("List pending permissions", async () => {
    const r = await req(`/workspace/${wsId}/permissions/pending/${sessionId}`);
    if (!Array.isArray(r)) throw new Error("Expected array");
    if (r.length === 0) throw new Error("No pending permissions");
    permId = r[0].id;
    if (!permId) throw new Error("No permission ID");
    return r;
  });

  // 9. Approve permission
  await check("Approve permission", () =>
    req(`/workspace/${wsId}/permissions/${permId}`, {
      method: "POST",
      body: JSON.stringify({ decision: "approved", scope: "session" }),
    }).then((r) => {
      if (r.status !== "approved") throw new Error(`Expected approved, got ${r.status}`);
      return r;
    })
  );

  // 10. Check audit trail
  await check("Audit trail has entries", async () => {
    const r = await req(`/workspace/${wsId}/audit`);
    if (!Array.isArray(r)) throw new Error("Expected array");
    if (r.length === 0) throw new Error("Audit trail is empty");
    const permEntry = r.find((e) => e.action?.startsWith("permission_"));
    if (!permEntry) throw new Error("No permission audit entry found");
    return r;
  });

  // 11. Skills endpoint
  await check("Skills endpoint", () =>
    req(`/workspace/${wsId}/skills`).then((r) => {
      if (!Array.isArray(r)) throw new Error("Expected array");
      return r;
    })
  );

  // 12. Write skill
  await check("Write skill", () =>
    req(`/workspace/${wsId}/skills/test-e2e`, {
      method: "PUT",
      body: JSON.stringify({ content: "# E2E Test Skill" }),
    }).then((r) => {
      if (!r.name) throw new Error("No skill name returned");
      return r;
    })
  );

  // Summary
  console.log(`\n${"=".repeat(40)}`);
  console.log(`Results: ${ok.length} passed, ${fail.length} failed`);
  if (ok.length > 0) {
    console.log(`\nPassed checks:`);
    ok.forEach((o) => console.log(`  ✅ ${o.label}`));
  }
  if (fail.length > 0) {
    console.log(`\nFailed checks:`);
    fail.forEach((f) => console.log(`  ❌ ${f.label}: ${f.error}`));
    process.exit(1);
  }
  console.log(`\n✅ All checks passed!`);
}

main().catch((err) => {
  console.error(`\n❌ Fatal error: ${err.message}`);
  process.exit(1);
});
