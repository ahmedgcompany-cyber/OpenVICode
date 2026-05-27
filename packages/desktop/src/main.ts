import { app, BrowserWindow } from "electron";
import { spawn, ChildProcess } from "child_process";
import { join, dirname } from "path";
import { existsSync } from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const nodeEnv = () => process.env["NODE_ENV"];

let serverProcess: ChildProcess | null = null;
let mainWindow: BrowserWindow | null = null;

function startServer(): Promise<void> {
  return new Promise((resolve, reject) => {
    const isDev = nodeEnv() !== "production";
    let serverPath: string;

    if (isDev) {
      serverPath = join(__dirname, "..", "..", "server", "src", "index.ts");
    } else {
      serverPath = join(__dirname, "..", "..", "server", "dist", "index.js");
    }

    if (!existsSync(serverPath)) {
      reject(new Error(`Server not found at ${serverPath}. Build the server first with: cd packages/server && bun run build`));
      return;
    }

    const args = isDev ? ["run", serverPath] : [serverPath];
    serverProcess = spawn("bun", args, {
      env: { ...process.env, PORT: "4096", OPENWORK_PRINT_TOKEN: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    });

    serverProcess.stdout?.on("data", (data: Buffer) => {
      const text = data.toString();
      console.log("[server]", text);
      if (text.includes("Server started")) resolve();
    });

    serverProcess.stderr?.on("data", (data: Buffer) => {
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
      contextIsolation: true,
    },
  });

  const isDev = nodeEnv() !== "production";
  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    const prodPath = join(__dirname, "..", "..", "frontend", "dist", "index.html");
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
