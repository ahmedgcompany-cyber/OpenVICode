import type { Handler } from "../router.ts";
import { ok } from "../router.ts";

const startTime = Date.now();

export const healthHandler: Handler = () => {
  return ok({
    status: "ok",
    uptime: Math.floor((Date.now() - startTime) / 1000),
    version: "0.1.0",
  });
};
