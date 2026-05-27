import { watch } from "chokidar";
import { join } from "path";
import { createModuleLog } from "./log.ts";

const log = createModuleLog("watcher");

export type ReloadListener = (reason: string) => void;

export class ConfigWatcher {
  private watcher: ReturnType<typeof watch> | null = null;
  private listeners: ReloadListener[] = [];
  private reloadRequired = false;
  private deferred = false;

  start(workspacePath: string) {
    const configDir = join(workspacePath, ".opencode");
    this.watcher = watch(configDir, {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 },
    });
    this.watcher.on("change", (path) => {
      if (path.endsWith("openwork.json") || path.endsWith(".md")) {
        log.info(`Config change detected: ${path}`);
        this.reloadRequired = true;
        this.notify(`Config file changed: ${path}`);
      }
    });
    log.info("Config watcher started");
  }

  onReload(listener: ReloadListener) {
    this.listeners.push(listener);
  }

  isReloadRequired() { return this.reloadRequired; }
  setDeferred(v: boolean) { this.deferred = v; }
  isDeferred() { return this.deferred; }

  resetReload() {
    this.reloadRequired = false;
    this.deferred = false;
  }

  stop() {
    this.watcher?.close();
  }

  private notify(reason: string) {
    for (const fn of this.listeners) fn(reason);
  }
}
