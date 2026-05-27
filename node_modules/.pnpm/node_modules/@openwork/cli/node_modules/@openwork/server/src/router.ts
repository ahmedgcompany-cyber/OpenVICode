import type { TokenScope } from "@openwork/shared";
import { AppError, AuthError, ForbiddenError } from "@openwork/shared";
import { verifyToken, requireScope } from "./auth.ts";
import { createModuleLog } from "./log.ts";

const log = createModuleLog("router");

export type Handler = (req: Request, params: Record<string, string>, body?: unknown) => Response | Promise<Response>;

interface Route {
  method: string;
  pattern: RegExp;
  paramNames: string[];
  handler: Handler;
  minScope?: TokenScope;
}

function corsHeaders() {
  const origin = "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

export class Router {
  private routes: Route[] = [];

  get(path: string, handler: Handler, minScope?: TokenScope) {
    this.add("GET", path, handler, minScope);
  }

  post(path: string, handler: Handler, minScope?: TokenScope) {
    this.add("POST", path, handler, minScope);
  }

  put(path: string, handler: Handler, minScope?: TokenScope) {
    this.add("PUT", path, handler, minScope);
  }

  delete(path: string, handler: Handler, minScope?: TokenScope) {
    this.add("DELETE", path, handler, minScope);
  }

  private add(method: string, path: string, handler: Handler, minScope?: TokenScope) {
    const paramNames: string[] = [];
    const patternStr = path.replace(/:(\w+)/g, (_, name) => {
      paramNames.push(name);
      return "([^/]+)";
    });
    const pattern = new RegExp(`^${patternStr}$`);
    this.routes.push({
      method,
      pattern,
      paramNames,
      handler,
      minScope,
    });
  }

  async dispatch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const method = req.method;

    if (method === "OPTIONS") {
      const matched = this.routes.some(r => url.pathname.match(r.pattern));
      if (matched) {
        return new Response(null, { status: 204, headers: corsHeaders() });
      }
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    for (const route of this.routes) {
      if (route.method !== method) continue;
      const match = url.pathname.match(route.pattern);
      if (!match) continue;

      const params: Record<string, string> = {};
      route.paramNames.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1]);
      });

      try {
        if (route.minScope) {
          const scope = verifyToken(req.headers.get("authorization"));
          requireScope(scope, route.minScope);
        }

        let body: unknown;
        if (method === "POST" || method === "PUT") {
          const contentType = req.headers.get("content-type") || "";
          if (contentType.includes("application/json")) {
            const text = await req.text();
            if (text.trim()) {
              try { body = JSON.parse(text); } catch {}
            }
          }
        }

        const res = await route.handler(req, params, body);
        return cors(res);
      } catch (err) {
        if (err instanceof AppError) {
          return cors(jsonResponse(err.status, { error: err.message, code: err.code }));
        }
        log.error(`Route handler error for ${method} ${url.pathname}`, err instanceof Error ? err.message : String(err));
        return cors(jsonResponse(500, { error: err instanceof Error ? err.message : String(err) }));
      }
    }

    return cors(jsonResponse(404, { error: "Not found" }));
  }
}

export function jsonResponse(status: number, data: unknown) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function cors(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(corsHeaders())) {
    headers.set(key, value);
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

export function sseResponse(stream: ReadableStream) {
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      ...corsHeaders(),
    },
  });
}

export function ok(data: unknown) {
  return jsonResponse(200, data);
}

export function created(data: unknown) {
  return jsonResponse(201, data);
}
