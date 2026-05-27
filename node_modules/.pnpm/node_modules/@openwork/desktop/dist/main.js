// src/main.ts
import { app, BrowserWindow } from "electron";
import { spawn } from "child_process";
import { join, dirname } from "path";
import { existsSync } from "fs";
import { fileURLToPath } from "url";
var __filename2 = fileURLToPath(import.meta.url);
var __dirname2 = dirname(__filename2);
var nodeEnv = () => process.env["NODE_ENV"];
var serverProcess = null;
var mainWindow = null;
function startServer() {
  return new Promise((resolve, reject) => {
    const isDev = nodeEnv() !== "production";
    let serverPath;
    if (isDev) {
      serverPath = join(__dirname2, "..", "..", "server", "src", "index.ts");
    } else {
      serverPath = join(__dirname2, "..", "..", "server", "dist", "index.js");
    }
    if (!existsSync(serverPath)) {
      reject(new Error(`Server not found at ${serverPath}. Build the server first with: cd packages/server && bun run build`));
      return;
    }
    const args = isDev ? ["run", serverPath] : [serverPath];
    serverProcess = spawn("bun", args, {
      env: { ...process.env, PORT: "4096", OPENWORK_PRINT_TOKEN: "1" },
      stdio: ["ignore", "pipe", "pipe"]
    });
    serverProcess.stdout?.on("data", (data) => {
      const text = data.toString();
      console.log("[server]", text);
      if (text.includes("Server started"))
        resolve();
    });
    serverProcess.stderr?.on("data", (data) => {
      console.error("[server:err]", data.toString());
    });
    serverProcess.on("error", reject);
    serverProcess.on("exit", (code) => {
      console.log(`Server exited with code ${code}`);
    });
    setTimeout(() => resolve(), 8000);
  });
}
async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: "OpenVICode",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  const isDev = nodeEnv() !== "production";
  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    const prodPath = join(__dirname2, "..", "..", "frontend", "dist", "index.html");
    mainWindow.loadFile(prodPath);
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}
app.whenReady().then(async () => {
  try {
    await startServer();
    await createWindow();
  } catch (err) {
    console.error("Failed to start:", err);
    app.quit();
  }
});
app.on("window-all-closed", () => {
  serverProcess?.kill();
  app.quit();
});
app.on("before-quit", () => {
  serverProcess?.kill();
});
