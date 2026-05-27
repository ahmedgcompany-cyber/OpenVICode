// @bun
var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toESMCache_node;
var __toESMCache_esm;
var __toESM = (mod, isNodeMode, target) => {
  var canCache = mod != null && typeof mod === "object";
  if (canCache) {
    var cache = isNodeMode ? __toESMCache_node ??= new WeakMap : __toESMCache_esm ??= new WeakMap;
    var cached = cache.get(mod);
    if (cached)
      return cached;
  }
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  for (let key of __getOwnPropNames(mod))
    if (!__hasOwnProp.call(to, key))
      __defProp(to, key, {
        get: __accessProp.bind(mod, key),
        enumerable: true
      });
  if (canCache)
    cache.set(mod, to);
  return to;
};
var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};
var __esm = (fn, res) => () => (fn && (res = fn(fn = 0)), res);
var __require = import.meta.require;

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/types.gen.js
var init_types_gen = () => {};

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/core/serverSentEvents.gen.js
var createSseClient = ({ onSseError, onSseEvent, responseTransformer, responseValidator, sseDefaultRetryDelay, sseMaxRetryAttempts, sseMaxRetryDelay, sseSleepFn, url, ...options }) => {
  let lastEventId;
  const sleep = sseSleepFn ?? ((ms) => new Promise((resolve3) => setTimeout(resolve3, ms)));
  const createStream = async function* () {
    let retryDelay = sseDefaultRetryDelay ?? 3000;
    let attempt = 0;
    const signal = options.signal ?? new AbortController().signal;
    while (true) {
      if (signal.aborted)
        break;
      attempt++;
      const headers = options.headers instanceof Headers ? options.headers : new Headers(options.headers);
      if (lastEventId !== undefined) {
        headers.set("Last-Event-ID", lastEventId);
      }
      try {
        const response = await fetch(url, { ...options, headers, signal });
        if (!response.ok)
          throw new Error(`SSE failed: ${response.status} ${response.statusText}`);
        if (!response.body)
          throw new Error("No body in SSE response");
        const reader = response.body.pipeThrough(new TextDecoderStream).getReader();
        let buffer = "";
        const abortHandler = () => {
          try {
            reader.cancel();
          } catch {}
        };
        signal.addEventListener("abort", abortHandler);
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done)
              break;
            buffer += value;
            const chunks = buffer.split(`

`);
            buffer = chunks.pop() ?? "";
            for (const chunk of chunks) {
              const lines = chunk.split(`
`);
              const dataLines = [];
              let eventName;
              for (const line of lines) {
                if (line.startsWith("data:")) {
                  dataLines.push(line.replace(/^data:\s*/, ""));
                } else if (line.startsWith("event:")) {
                  eventName = line.replace(/^event:\s*/, "");
                } else if (line.startsWith("id:")) {
                  lastEventId = line.replace(/^id:\s*/, "");
                } else if (line.startsWith("retry:")) {
                  const parsed = Number.parseInt(line.replace(/^retry:\s*/, ""), 10);
                  if (!Number.isNaN(parsed)) {
                    retryDelay = parsed;
                  }
                }
              }
              let data;
              let parsedJson = false;
              if (dataLines.length) {
                const rawData = dataLines.join(`
`);
                try {
                  data = JSON.parse(rawData);
                  parsedJson = true;
                } catch {
                  data = rawData;
                }
              }
              if (parsedJson) {
                if (responseValidator) {
                  await responseValidator(data);
                }
                if (responseTransformer) {
                  data = await responseTransformer(data);
                }
              }
              onSseEvent?.({
                data,
                event: eventName,
                id: lastEventId,
                retry: retryDelay
              });
              if (dataLines.length) {
                yield data;
              }
            }
          }
        } finally {
          signal.removeEventListener("abort", abortHandler);
          reader.releaseLock();
        }
        break;
      } catch (error) {
        onSseError?.(error);
        if (sseMaxRetryAttempts !== undefined && attempt >= sseMaxRetryAttempts) {
          break;
        }
        const backoff = Math.min(retryDelay * 2 ** (attempt - 1), sseMaxRetryDelay ?? 30000);
        await sleep(backoff);
      }
    }
  };
  const stream = createStream();
  return { stream };
};

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/core/auth.gen.js
var getAuthToken = async (auth, callback) => {
  const token = typeof callback === "function" ? await callback(auth) : callback;
  if (!token) {
    return;
  }
  if (auth.scheme === "bearer") {
    return `Bearer ${token}`;
  }
  if (auth.scheme === "basic") {
    return `Basic ${btoa(token)}`;
  }
  return token;
};

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/core/bodySerializer.gen.js
var jsonBodySerializer;
var init_bodySerializer_gen = __esm(() => {
  jsonBodySerializer = {
    bodySerializer: (body) => JSON.stringify(body, (_key, value) => typeof value === "bigint" ? value.toString() : value)
  };
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/core/pathSerializer.gen.js
var separatorArrayExplode = (style) => {
  switch (style) {
    case "label":
      return ".";
    case "matrix":
      return ";";
    case "simple":
      return ",";
    default:
      return "&";
  }
}, separatorArrayNoExplode = (style) => {
  switch (style) {
    case "form":
      return ",";
    case "pipeDelimited":
      return "|";
    case "spaceDelimited":
      return "%20";
    default:
      return ",";
  }
}, separatorObjectExplode = (style) => {
  switch (style) {
    case "label":
      return ".";
    case "matrix":
      return ";";
    case "simple":
      return ",";
    default:
      return "&";
  }
}, serializeArrayParam = ({ allowReserved, explode, name, style, value }) => {
  if (!explode) {
    const joinedValues2 = (allowReserved ? value : value.map((v) => encodeURIComponent(v))).join(separatorArrayNoExplode(style));
    switch (style) {
      case "label":
        return `.${joinedValues2}`;
      case "matrix":
        return `;${name}=${joinedValues2}`;
      case "simple":
        return joinedValues2;
      default:
        return `${name}=${joinedValues2}`;
    }
  }
  const separator = separatorArrayExplode(style);
  const joinedValues = value.map((v) => {
    if (style === "label" || style === "simple") {
      return allowReserved ? v : encodeURIComponent(v);
    }
    return serializePrimitiveParam({
      allowReserved,
      name,
      value: v
    });
  }).join(separator);
  return style === "label" || style === "matrix" ? separator + joinedValues : joinedValues;
}, serializePrimitiveParam = ({ allowReserved, name, value }) => {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value === "object") {
    throw new Error("Deeply-nested arrays/objects aren\u2019t supported. Provide your own `querySerializer()` to handle these.");
  }
  return `${name}=${allowReserved ? value : encodeURIComponent(value)}`;
}, serializeObjectParam = ({ allowReserved, explode, name, style, value, valueOnly }) => {
  if (value instanceof Date) {
    return valueOnly ? value.toISOString() : `${name}=${value.toISOString()}`;
  }
  if (style !== "deepObject" && !explode) {
    let values = [];
    Object.entries(value).forEach(([key, v]) => {
      values = [...values, key, allowReserved ? v : encodeURIComponent(v)];
    });
    const joinedValues2 = values.join(",");
    switch (style) {
      case "form":
        return `${name}=${joinedValues2}`;
      case "label":
        return `.${joinedValues2}`;
      case "matrix":
        return `;${name}=${joinedValues2}`;
      default:
        return joinedValues2;
    }
  }
  const separator = separatorObjectExplode(style);
  const joinedValues = Object.entries(value).map(([key, v]) => serializePrimitiveParam({
    allowReserved,
    name: style === "deepObject" ? `${name}[${key}]` : key,
    value: v
  })).join(separator);
  return style === "label" || style === "matrix" ? separator + joinedValues : joinedValues;
};

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/core/utils.gen.js
var PATH_PARAM_RE, defaultPathSerializer = ({ path, url: _url }) => {
  let url = _url;
  const matches = _url.match(PATH_PARAM_RE);
  if (matches) {
    for (const match of matches) {
      let explode = false;
      let name = match.substring(1, match.length - 1);
      let style = "simple";
      if (name.endsWith("*")) {
        explode = true;
        name = name.substring(0, name.length - 1);
      }
      if (name.startsWith(".")) {
        name = name.substring(1);
        style = "label";
      } else if (name.startsWith(";")) {
        name = name.substring(1);
        style = "matrix";
      }
      const value = path[name];
      if (value === undefined || value === null) {
        continue;
      }
      if (Array.isArray(value)) {
        url = url.replace(match, serializeArrayParam({ explode, name, style, value }));
        continue;
      }
      if (typeof value === "object") {
        url = url.replace(match, serializeObjectParam({
          explode,
          name,
          style,
          value,
          valueOnly: true
        }));
        continue;
      }
      if (style === "matrix") {
        url = url.replace(match, `;${serializePrimitiveParam({
          name,
          value
        })}`);
        continue;
      }
      const replaceValue = encodeURIComponent(style === "label" ? `.${value}` : value);
      url = url.replace(match, replaceValue);
    }
  }
  return url;
}, getUrl = ({ baseUrl, path, query, querySerializer, url: _url }) => {
  const pathUrl = _url.startsWith("/") ? _url : `/${_url}`;
  let url = (baseUrl ?? "") + pathUrl;
  if (path) {
    url = defaultPathSerializer({ path, url });
  }
  let search = query ? querySerializer(query) : "";
  if (search.startsWith("?")) {
    search = search.substring(1);
  }
  if (search) {
    url += `?${search}`;
  }
  return url;
};
var init_utils_gen = __esm(() => {
  PATH_PARAM_RE = /\{[^{}]+\}/g;
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/client/utils.gen.js
class Interceptors {
  _fns;
  constructor() {
    this._fns = [];
  }
  clear() {
    this._fns = [];
  }
  getInterceptorIndex(id) {
    if (typeof id === "number") {
      return this._fns[id] ? id : -1;
    } else {
      return this._fns.indexOf(id);
    }
  }
  exists(id) {
    const index = this.getInterceptorIndex(id);
    return !!this._fns[index];
  }
  eject(id) {
    const index = this.getInterceptorIndex(id);
    if (this._fns[index]) {
      this._fns[index] = null;
    }
  }
  update(id, fn) {
    const index = this.getInterceptorIndex(id);
    if (this._fns[index]) {
      this._fns[index] = fn;
      return id;
    } else {
      return false;
    }
  }
  use(fn) {
    this._fns = [...this._fns, fn];
    return this._fns.length - 1;
  }
}
var createQuerySerializer = ({ allowReserved, array, object } = {}) => {
  const querySerializer = (queryParams) => {
    const search = [];
    if (queryParams && typeof queryParams === "object") {
      for (const name in queryParams) {
        const value = queryParams[name];
        if (value === undefined || value === null) {
          continue;
        }
        if (Array.isArray(value)) {
          const serializedArray = serializeArrayParam({
            allowReserved,
            explode: true,
            name,
            style: "form",
            value,
            ...array
          });
          if (serializedArray)
            search.push(serializedArray);
        } else if (typeof value === "object") {
          const serializedObject = serializeObjectParam({
            allowReserved,
            explode: true,
            name,
            style: "deepObject",
            value,
            ...object
          });
          if (serializedObject)
            search.push(serializedObject);
        } else {
          const serializedPrimitive = serializePrimitiveParam({
            allowReserved,
            name,
            value
          });
          if (serializedPrimitive)
            search.push(serializedPrimitive);
        }
      }
    }
    return search.join("&");
  };
  return querySerializer;
}, getParseAs = (contentType) => {
  if (!contentType) {
    return "stream";
  }
  const cleanContent = contentType.split(";")[0]?.trim();
  if (!cleanContent) {
    return;
  }
  if (cleanContent.startsWith("application/json") || cleanContent.endsWith("+json")) {
    return "json";
  }
  if (cleanContent === "multipart/form-data") {
    return "formData";
  }
  if (["application/", "audio/", "image/", "video/"].some((type) => cleanContent.startsWith(type))) {
    return "blob";
  }
  if (cleanContent.startsWith("text/")) {
    return "text";
  }
  return;
}, checkForExistence = (options, name) => {
  if (!name) {
    return false;
  }
  if (options.headers.has(name) || options.query?.[name] || options.headers.get("Cookie")?.includes(`${name}=`)) {
    return true;
  }
  return false;
}, setAuthParams = async ({ security, ...options }) => {
  for (const auth of security) {
    if (checkForExistence(options, auth.name)) {
      continue;
    }
    const token = await getAuthToken(auth, options.auth);
    if (!token) {
      continue;
    }
    const name = auth.name ?? "Authorization";
    switch (auth.in) {
      case "query":
        if (!options.query) {
          options.query = {};
        }
        options.query[name] = token;
        break;
      case "cookie":
        options.headers.append("Cookie", `${name}=${token}`);
        break;
      case "header":
      default:
        options.headers.set(name, token);
        break;
    }
  }
}, buildUrl = (options) => getUrl({
  baseUrl: options.baseUrl,
  path: options.path,
  query: options.query,
  querySerializer: typeof options.querySerializer === "function" ? options.querySerializer : createQuerySerializer(options.querySerializer),
  url: options.url
}), mergeConfigs = (a, b) => {
  const config = { ...a, ...b };
  if (config.baseUrl?.endsWith("/")) {
    config.baseUrl = config.baseUrl.substring(0, config.baseUrl.length - 1);
  }
  config.headers = mergeHeaders(a.headers, b.headers);
  return config;
}, mergeHeaders = (...headers) => {
  const mergedHeaders = new Headers;
  for (const header of headers) {
    if (!header || typeof header !== "object") {
      continue;
    }
    const iterator = header instanceof Headers ? header.entries() : Object.entries(header);
    for (const [key, value] of iterator) {
      if (value === null) {
        mergedHeaders.delete(key);
      } else if (Array.isArray(value)) {
        for (const v of value) {
          mergedHeaders.append(key, v);
        }
      } else if (value !== undefined) {
        mergedHeaders.set(key, typeof value === "object" ? JSON.stringify(value) : value);
      }
    }
  }
  return mergedHeaders;
}, createInterceptors = () => ({
  error: new Interceptors,
  request: new Interceptors,
  response: new Interceptors
}), defaultQuerySerializer, defaultHeaders, createConfig = (override = {}) => ({
  ...jsonBodySerializer,
  headers: defaultHeaders,
  parseAs: "auto",
  querySerializer: defaultQuerySerializer,
  ...override
});
var init_utils_gen2 = __esm(() => {
  init_bodySerializer_gen();
  init_utils_gen();
  defaultQuerySerializer = createQuerySerializer({
    allowReserved: false,
    array: {
      explode: true,
      style: "form"
    },
    object: {
      explode: true,
      style: "deepObject"
    }
  });
  defaultHeaders = {
    "Content-Type": "application/json"
  };
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/client/client.gen.js
var createClient = (config = {}) => {
  let _config = mergeConfigs(createConfig(), config);
  const getConfig = () => ({ ..._config });
  const setConfig = (config2) => {
    _config = mergeConfigs(_config, config2);
    return getConfig();
  };
  const interceptors = createInterceptors();
  const beforeRequest = async (options) => {
    const opts = {
      ..._config,
      ...options,
      fetch: options.fetch ?? _config.fetch ?? globalThis.fetch,
      headers: mergeHeaders(_config.headers, options.headers),
      serializedBody: undefined
    };
    if (opts.security) {
      await setAuthParams({
        ...opts,
        security: opts.security
      });
    }
    if (opts.requestValidator) {
      await opts.requestValidator(opts);
    }
    if (opts.body && opts.bodySerializer) {
      opts.serializedBody = opts.bodySerializer(opts.body);
    }
    if (opts.serializedBody === undefined || opts.serializedBody === "") {
      opts.headers.delete("Content-Type");
    }
    const url = buildUrl(opts);
    return { opts, url };
  };
  const request = async (options) => {
    const { opts, url } = await beforeRequest(options);
    const requestInit = {
      redirect: "follow",
      ...opts,
      body: opts.serializedBody
    };
    let request2 = new Request(url, requestInit);
    for (const fn of interceptors.request._fns) {
      if (fn) {
        request2 = await fn(request2, opts);
      }
    }
    const _fetch = opts.fetch;
    let response = await _fetch(request2);
    for (const fn of interceptors.response._fns) {
      if (fn) {
        response = await fn(response, request2, opts);
      }
    }
    const result = {
      request: request2,
      response
    };
    if (response.ok) {
      if (response.status === 204 || response.headers.get("Content-Length") === "0") {
        return opts.responseStyle === "data" ? {} : {
          data: {},
          ...result
        };
      }
      const parseAs = (opts.parseAs === "auto" ? getParseAs(response.headers.get("Content-Type")) : opts.parseAs) ?? "json";
      let data;
      switch (parseAs) {
        case "arrayBuffer":
        case "blob":
        case "formData":
        case "json":
        case "text":
          data = await response[parseAs]();
          break;
        case "stream":
          return opts.responseStyle === "data" ? response.body : {
            data: response.body,
            ...result
          };
      }
      if (parseAs === "json") {
        if (opts.responseValidator) {
          await opts.responseValidator(data);
        }
        if (opts.responseTransformer) {
          data = await opts.responseTransformer(data);
        }
      }
      return opts.responseStyle === "data" ? data : {
        data,
        ...result
      };
    }
    const textError = await response.text();
    let jsonError;
    try {
      jsonError = JSON.parse(textError);
    } catch {}
    const error = jsonError ?? textError;
    let finalError = error;
    for (const fn of interceptors.error._fns) {
      if (fn) {
        finalError = await fn(error, response, request2, opts);
      }
    }
    finalError = finalError || {};
    if (opts.throwOnError) {
      throw finalError;
    }
    return opts.responseStyle === "data" ? undefined : {
      error: finalError,
      ...result
    };
  };
  const makeMethod = (method) => {
    const fn = (options) => request({ ...options, method });
    fn.sse = async (options) => {
      const { opts, url } = await beforeRequest(options);
      return createSseClient({
        ...opts,
        body: opts.body,
        headers: opts.headers,
        method,
        url
      });
    };
    return fn;
  };
  return {
    buildUrl,
    connect: makeMethod("CONNECT"),
    delete: makeMethod("DELETE"),
    get: makeMethod("GET"),
    getConfig,
    head: makeMethod("HEAD"),
    interceptors,
    options: makeMethod("OPTIONS"),
    patch: makeMethod("PATCH"),
    post: makeMethod("POST"),
    put: makeMethod("PUT"),
    request,
    setConfig,
    trace: makeMethod("TRACE")
  };
};
var init_client_gen = __esm(() => {
  init_utils_gen2();
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/core/params.gen.js
var extraPrefixesMap, extraPrefixes;
var init_params_gen = __esm(() => {
  extraPrefixesMap = {
    $body_: "body",
    $headers_: "headers",
    $path_: "path",
    $query_: "query"
  };
  extraPrefixes = Object.entries(extraPrefixesMap);
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/client/index.js
var init_client = __esm(() => {
  init_bodySerializer_gen();
  init_params_gen();
  init_client_gen();
  init_utils_gen2();
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/client.gen.js
var client;
var init_client_gen2 = __esm(() => {
  init_client();
  client = createClient(createConfig({
    baseUrl: "http://localhost:4096"
  }));
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/gen/sdk.gen.js
class _HeyApiClient {
  _client = client;
  constructor(args) {
    if (args?.client) {
      this._client = args.client;
    }
  }
}
var Global, Project, Pty, Config, Tool, Instance, Path, Vcs, Session, Command, Oauth, Provider, Find, File, App, Auth, Mcp, Lsp, Formatter, Control, Tui, Event, OpencodeClient;
var init_sdk_gen = __esm(() => {
  init_client_gen2();
  Global = class Global extends _HeyApiClient {
    event(options) {
      return (options?.client ?? this._client).get.sse({
        url: "/global/event",
        ...options
      });
    }
  };
  Project = class Project extends _HeyApiClient {
    list(options) {
      return (options?.client ?? this._client).get({
        url: "/project",
        ...options
      });
    }
    current(options) {
      return (options?.client ?? this._client).get({
        url: "/project/current",
        ...options
      });
    }
  };
  Pty = class Pty extends _HeyApiClient {
    list(options) {
      return (options?.client ?? this._client).get({
        url: "/pty",
        ...options
      });
    }
    create(options) {
      return (options?.client ?? this._client).post({
        url: "/pty",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    remove(options) {
      return (options.client ?? this._client).delete({
        url: "/pty/{id}",
        ...options
      });
    }
    get(options) {
      return (options.client ?? this._client).get({
        url: "/pty/{id}",
        ...options
      });
    }
    update(options) {
      return (options.client ?? this._client).put({
        url: "/pty/{id}",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    connect(options) {
      return (options.client ?? this._client).get({
        url: "/pty/{id}/connect",
        ...options
      });
    }
  };
  Config = class Config extends _HeyApiClient {
    get(options) {
      return (options?.client ?? this._client).get({
        url: "/config",
        ...options
      });
    }
    update(options) {
      return (options?.client ?? this._client).patch({
        url: "/config",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    providers(options) {
      return (options?.client ?? this._client).get({
        url: "/config/providers",
        ...options
      });
    }
  };
  Tool = class Tool extends _HeyApiClient {
    ids(options) {
      return (options?.client ?? this._client).get({
        url: "/experimental/tool/ids",
        ...options
      });
    }
    list(options) {
      return (options.client ?? this._client).get({
        url: "/experimental/tool",
        ...options
      });
    }
  };
  Instance = class Instance extends _HeyApiClient {
    dispose(options) {
      return (options?.client ?? this._client).post({
        url: "/instance/dispose",
        ...options
      });
    }
  };
  Path = class Path extends _HeyApiClient {
    get(options) {
      return (options?.client ?? this._client).get({
        url: "/path",
        ...options
      });
    }
  };
  Vcs = class Vcs extends _HeyApiClient {
    get(options) {
      return (options?.client ?? this._client).get({
        url: "/vcs",
        ...options
      });
    }
  };
  Session = class Session extends _HeyApiClient {
    list(options) {
      return (options?.client ?? this._client).get({
        url: "/session",
        ...options
      });
    }
    create(options) {
      return (options?.client ?? this._client).post({
        url: "/session",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    status(options) {
      return (options?.client ?? this._client).get({
        url: "/session/status",
        ...options
      });
    }
    delete(options) {
      return (options.client ?? this._client).delete({
        url: "/session/{id}",
        ...options
      });
    }
    get(options) {
      return (options.client ?? this._client).get({
        url: "/session/{id}",
        ...options
      });
    }
    update(options) {
      return (options.client ?? this._client).patch({
        url: "/session/{id}",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    children(options) {
      return (options.client ?? this._client).get({
        url: "/session/{id}/children",
        ...options
      });
    }
    todo(options) {
      return (options.client ?? this._client).get({
        url: "/session/{id}/todo",
        ...options
      });
    }
    init(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/init",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    fork(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/fork",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    abort(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/abort",
        ...options
      });
    }
    unshare(options) {
      return (options.client ?? this._client).delete({
        url: "/session/{id}/share",
        ...options
      });
    }
    share(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/share",
        ...options
      });
    }
    diff(options) {
      return (options.client ?? this._client).get({
        url: "/session/{id}/diff",
        ...options
      });
    }
    summarize(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/summarize",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    messages(options) {
      return (options.client ?? this._client).get({
        url: "/session/{id}/message",
        ...options
      });
    }
    prompt(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/message",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    message(options) {
      return (options.client ?? this._client).get({
        url: "/session/{id}/message/{messageID}",
        ...options
      });
    }
    promptAsync(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/prompt_async",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    command(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/command",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    shell(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/shell",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    revert(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/revert",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    unrevert(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/unrevert",
        ...options
      });
    }
  };
  Command = class Command extends _HeyApiClient {
    list(options) {
      return (options?.client ?? this._client).get({
        url: "/command",
        ...options
      });
    }
  };
  Oauth = class Oauth extends _HeyApiClient {
    authorize(options) {
      return (options.client ?? this._client).post({
        url: "/provider/{id}/oauth/authorize",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    callback(options) {
      return (options.client ?? this._client).post({
        url: "/provider/{id}/oauth/callback",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
  };
  Provider = class Provider extends _HeyApiClient {
    list(options) {
      return (options?.client ?? this._client).get({
        url: "/provider",
        ...options
      });
    }
    auth(options) {
      return (options?.client ?? this._client).get({
        url: "/provider/auth",
        ...options
      });
    }
    oauth = new Oauth({ client: this._client });
  };
  Find = class Find extends _HeyApiClient {
    text(options) {
      return (options.client ?? this._client).get({
        url: "/find",
        ...options
      });
    }
    files(options) {
      return (options.client ?? this._client).get({
        url: "/find/file",
        ...options
      });
    }
    symbols(options) {
      return (options.client ?? this._client).get({
        url: "/find/symbol",
        ...options
      });
    }
  };
  File = class File extends _HeyApiClient {
    list(options) {
      return (options.client ?? this._client).get({
        url: "/file",
        ...options
      });
    }
    read(options) {
      return (options.client ?? this._client).get({
        url: "/file/content",
        ...options
      });
    }
    status(options) {
      return (options?.client ?? this._client).get({
        url: "/file/status",
        ...options
      });
    }
  };
  App = class App extends _HeyApiClient {
    log(options) {
      return (options?.client ?? this._client).post({
        url: "/log",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    agents(options) {
      return (options?.client ?? this._client).get({
        url: "/agent",
        ...options
      });
    }
  };
  Auth = class Auth extends _HeyApiClient {
    remove(options) {
      return (options.client ?? this._client).delete({
        url: "/mcp/{name}/auth",
        ...options
      });
    }
    start(options) {
      return (options.client ?? this._client).post({
        url: "/mcp/{name}/auth",
        ...options
      });
    }
    callback(options) {
      return (options.client ?? this._client).post({
        url: "/mcp/{name}/auth/callback",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    authenticate(options) {
      return (options.client ?? this._client).post({
        url: "/mcp/{name}/auth/authenticate",
        ...options
      });
    }
    set(options) {
      return (options.client ?? this._client).put({
        url: "/auth/{id}",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
  };
  Mcp = class Mcp extends _HeyApiClient {
    status(options) {
      return (options?.client ?? this._client).get({
        url: "/mcp",
        ...options
      });
    }
    add(options) {
      return (options?.client ?? this._client).post({
        url: "/mcp",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    connect(options) {
      return (options.client ?? this._client).post({
        url: "/mcp/{name}/connect",
        ...options
      });
    }
    disconnect(options) {
      return (options.client ?? this._client).post({
        url: "/mcp/{name}/disconnect",
        ...options
      });
    }
    auth = new Auth({ client: this._client });
  };
  Lsp = class Lsp extends _HeyApiClient {
    status(options) {
      return (options?.client ?? this._client).get({
        url: "/lsp",
        ...options
      });
    }
  };
  Formatter = class Formatter extends _HeyApiClient {
    status(options) {
      return (options?.client ?? this._client).get({
        url: "/formatter",
        ...options
      });
    }
  };
  Control = class Control extends _HeyApiClient {
    next(options) {
      return (options?.client ?? this._client).get({
        url: "/tui/control/next",
        ...options
      });
    }
    response(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/control/response",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
  };
  Tui = class Tui extends _HeyApiClient {
    appendPrompt(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/append-prompt",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    openHelp(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/open-help",
        ...options
      });
    }
    openSessions(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/open-sessions",
        ...options
      });
    }
    openThemes(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/open-themes",
        ...options
      });
    }
    openModels(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/open-models",
        ...options
      });
    }
    submitPrompt(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/submit-prompt",
        ...options
      });
    }
    clearPrompt(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/clear-prompt",
        ...options
      });
    }
    executeCommand(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/execute-command",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    showToast(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/show-toast",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    publish(options) {
      return (options?.client ?? this._client).post({
        url: "/tui/publish",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers
        }
      });
    }
    control = new Control({ client: this._client });
  };
  Event = class Event extends _HeyApiClient {
    subscribe(options) {
      return (options?.client ?? this._client).get.sse({
        url: "/event",
        ...options
      });
    }
  };
  OpencodeClient = class OpencodeClient extends _HeyApiClient {
    postSessionIdPermissionsPermissionId(options) {
      return (options.client ?? this._client).post({
        url: "/session/{id}/permissions/{permissionID}",
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      });
    }
    global = new Global({ client: this._client });
    project = new Project({ client: this._client });
    pty = new Pty({ client: this._client });
    config = new Config({ client: this._client });
    tool = new Tool({ client: this._client });
    instance = new Instance({ client: this._client });
    path = new Path({ client: this._client });
    vcs = new Vcs({ client: this._client });
    session = new Session({ client: this._client });
    command = new Command({ client: this._client });
    provider = new Provider({ client: this._client });
    find = new Find({ client: this._client });
    file = new File({ client: this._client });
    app = new App({ client: this._client });
    mcp = new Mcp({ client: this._client });
    lsp = new Lsp({ client: this._client });
    formatter = new Formatter({ client: this._client });
    tui = new Tui({ client: this._client });
    auth = new Auth({ client: this._client });
    event = new Event({ client: this._client });
  };
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/client.js
function pick(value, fallback) {
  if (!value)
    return;
  if (!fallback)
    return value;
  if (value === fallback)
    return fallback;
  if (value === encodeURIComponent(fallback))
    return fallback;
  return value;
}
function rewrite(request, directory) {
  if (request.method !== "GET" && request.method !== "HEAD")
    return request;
  const value = pick(request.headers.get("x-opencode-directory"), directory);
  if (!value)
    return request;
  const url = new URL(request.url);
  if (!url.searchParams.has("directory")) {
    url.searchParams.set("directory", value);
  }
  const next = new Request(url, request);
  next.headers.delete("x-opencode-directory");
  return next;
}
function createOpencodeClient(config) {
  if (!config?.fetch) {
    const customFetch = (req) => {
      req.timeout = false;
      return fetch(req);
    };
    config = {
      ...config,
      fetch: customFetch
    };
  }
  if (config?.directory) {
    config.headers = {
      ...config.headers,
      "x-opencode-directory": encodeURIComponent(config.directory)
    };
  }
  const client2 = createClient(config);
  client2.interceptors.request.use((request) => rewrite(request, config?.directory));
  return new OpencodeClient({ client: client2 });
}
var init_client2 = __esm(() => {
  init_client_gen();
  init_sdk_gen();
  init_types_gen();
});

// ../../node_modules/.pnpm/isexe@2.0.0/node_modules/isexe/windows.js
var require_windows = __commonJS((exports, module) => {
  module.exports = isexe;
  isexe.sync = sync;
  var fs = __require("fs");
  function checkPathExt(path, options) {
    var pathext = options.pathExt !== undefined ? options.pathExt : process.env.PATHEXT;
    if (!pathext) {
      return true;
    }
    pathext = pathext.split(";");
    if (pathext.indexOf("") !== -1) {
      return true;
    }
    for (var i = 0;i < pathext.length; i++) {
      var p = pathext[i].toLowerCase();
      if (p && path.substr(-p.length).toLowerCase() === p) {
        return true;
      }
    }
    return false;
  }
  function checkStat(stat4, path, options) {
    if (!stat4.isSymbolicLink() && !stat4.isFile()) {
      return false;
    }
    return checkPathExt(path, options);
  }
  function isexe(path, options, cb) {
    fs.stat(path, function(er, stat4) {
      cb(er, er ? false : checkStat(stat4, path, options));
    });
  }
  function sync(path, options) {
    return checkStat(fs.statSync(path), path, options);
  }
});

// ../../node_modules/.pnpm/isexe@2.0.0/node_modules/isexe/mode.js
var require_mode = __commonJS((exports, module) => {
  module.exports = isexe;
  isexe.sync = sync;
  var fs = __require("fs");
  function isexe(path, options, cb) {
    fs.stat(path, function(er, stat4) {
      cb(er, er ? false : checkStat(stat4, options));
    });
  }
  function sync(path, options) {
    return checkStat(fs.statSync(path), options);
  }
  function checkStat(stat4, options) {
    return stat4.isFile() && checkMode(stat4, options);
  }
  function checkMode(stat4, options) {
    var mod = stat4.mode;
    var uid = stat4.uid;
    var gid = stat4.gid;
    var myUid = options.uid !== undefined ? options.uid : process.getuid && process.getuid();
    var myGid = options.gid !== undefined ? options.gid : process.getgid && process.getgid();
    var u = parseInt("100", 8);
    var g = parseInt("010", 8);
    var o = parseInt("001", 8);
    var ug = u | g;
    var ret = mod & o || mod & g && gid === myGid || mod & u && uid === myUid || mod & ug && myUid === 0;
    return ret;
  }
});

// ../../node_modules/.pnpm/isexe@2.0.0/node_modules/isexe/index.js
var require_isexe = __commonJS((exports, module) => {
  var fs = __require("fs");
  var core;
  if (process.platform === "win32" || global.TESTING_WINDOWS) {
    core = require_windows();
  } else {
    core = require_mode();
  }
  module.exports = isexe;
  isexe.sync = sync;
  function isexe(path, options, cb) {
    if (typeof options === "function") {
      cb = options;
      options = {};
    }
    if (!cb) {
      if (typeof Promise !== "function") {
        throw new TypeError("callback not provided");
      }
      return new Promise(function(resolve3, reject) {
        isexe(path, options || {}, function(er, is) {
          if (er) {
            reject(er);
          } else {
            resolve3(is);
          }
        });
      });
    }
    core(path, options || {}, function(er, is) {
      if (er) {
        if (er.code === "EACCES" || options && options.ignoreErrors) {
          er = null;
          is = false;
        }
      }
      cb(er, is);
    });
  }
  function sync(path, options) {
    try {
      return core.sync(path, options || {});
    } catch (er) {
      if (options && options.ignoreErrors || er.code === "EACCES") {
        return false;
      } else {
        throw er;
      }
    }
  }
});

// ../../node_modules/.pnpm/which@2.0.2/node_modules/which/which.js
var require_which = __commonJS((exports, module) => {
  var isWindows2 = process.platform === "win32" || process.env.OSTYPE === "cygwin" || process.env.OSTYPE === "msys";
  var path = __require("path");
  var COLON = isWindows2 ? ";" : ":";
  var isexe = require_isexe();
  var getNotFoundError = (cmd) => Object.assign(new Error(`not found: ${cmd}`), { code: "ENOENT" });
  var getPathInfo = (cmd, opt) => {
    const colon = opt.colon || COLON;
    const pathEnv = cmd.match(/\//) || isWindows2 && cmd.match(/\\/) ? [""] : [
      ...isWindows2 ? [process.cwd()] : [],
      ...(opt.path || process.env.PATH || "").split(colon)
    ];
    const pathExtExe = isWindows2 ? opt.pathExt || process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM" : "";
    const pathExt = isWindows2 ? pathExtExe.split(colon) : [""];
    if (isWindows2) {
      if (cmd.indexOf(".") !== -1 && pathExt[0] !== "")
        pathExt.unshift("");
    }
    return {
      pathEnv,
      pathExt,
      pathExtExe
    };
  };
  var which = (cmd, opt, cb) => {
    if (typeof opt === "function") {
      cb = opt;
      opt = {};
    }
    if (!opt)
      opt = {};
    const { pathEnv, pathExt, pathExtExe } = getPathInfo(cmd, opt);
    const found = [];
    const step = (i) => new Promise((resolve3, reject) => {
      if (i === pathEnv.length)
        return opt.all && found.length ? resolve3(found) : reject(getNotFoundError(cmd));
      const ppRaw = pathEnv[i];
      const pathPart = /^".*"$/.test(ppRaw) ? ppRaw.slice(1, -1) : ppRaw;
      const pCmd = path.join(pathPart, cmd);
      const p = !pathPart && /^\.[\\\/]/.test(cmd) ? cmd.slice(0, 2) + pCmd : pCmd;
      resolve3(subStep(p, i, 0));
    });
    const subStep = (p, i, ii) => new Promise((resolve3, reject) => {
      if (ii === pathExt.length)
        return resolve3(step(i + 1));
      const ext = pathExt[ii];
      isexe(p + ext, { pathExt: pathExtExe }, (er, is) => {
        if (!er && is) {
          if (opt.all)
            found.push(p + ext);
          else
            return resolve3(p + ext);
        }
        return resolve3(subStep(p, i, ii + 1));
      });
    });
    return cb ? step(0).then((res) => cb(null, res), cb) : step(0);
  };
  var whichSync = (cmd, opt) => {
    opt = opt || {};
    const { pathEnv, pathExt, pathExtExe } = getPathInfo(cmd, opt);
    const found = [];
    for (let i = 0;i < pathEnv.length; i++) {
      const ppRaw = pathEnv[i];
      const pathPart = /^".*"$/.test(ppRaw) ? ppRaw.slice(1, -1) : ppRaw;
      const pCmd = path.join(pathPart, cmd);
      const p = !pathPart && /^\.[\\\/]/.test(cmd) ? cmd.slice(0, 2) + pCmd : pCmd;
      for (let j = 0;j < pathExt.length; j++) {
        const cur = p + pathExt[j];
        try {
          const is = isexe.sync(cur, { pathExt: pathExtExe });
          if (is) {
            if (opt.all)
              found.push(cur);
            else
              return cur;
          }
        } catch (ex) {}
      }
    }
    if (opt.all && found.length)
      return found;
    if (opt.nothrow)
      return null;
    throw getNotFoundError(cmd);
  };
  module.exports = which;
  which.sync = whichSync;
});

// ../../node_modules/.pnpm/path-key@3.1.1/node_modules/path-key/index.js
var require_path_key = __commonJS((exports, module) => {
  var pathKey = (options = {}) => {
    const environment = options.env || process.env;
    const platform = options.platform || process.platform;
    if (platform !== "win32") {
      return "PATH";
    }
    return Object.keys(environment).reverse().find((key) => key.toUpperCase() === "PATH") || "Path";
  };
  module.exports = pathKey;
  module.exports.default = pathKey;
});

// ../../node_modules/.pnpm/cross-spawn@7.0.6/node_modules/cross-spawn/lib/util/resolveCommand.js
var require_resolveCommand = __commonJS((exports, module) => {
  var path = __require("path");
  var which = require_which();
  var getPathKey = require_path_key();
  function resolveCommandAttempt(parsed, withoutPathExt) {
    const env = parsed.options.env || process.env;
    const cwd = process.cwd();
    const hasCustomCwd = parsed.options.cwd != null;
    const shouldSwitchCwd = hasCustomCwd && process.chdir !== undefined && !process.chdir.disabled;
    if (shouldSwitchCwd) {
      try {
        process.chdir(parsed.options.cwd);
      } catch (err) {}
    }
    let resolved;
    try {
      resolved = which.sync(parsed.command, {
        path: env[getPathKey({ env })],
        pathExt: withoutPathExt ? path.delimiter : undefined
      });
    } catch (e) {} finally {
      if (shouldSwitchCwd) {
        process.chdir(cwd);
      }
    }
    if (resolved) {
      resolved = path.resolve(hasCustomCwd ? parsed.options.cwd : "", resolved);
    }
    return resolved;
  }
  function resolveCommand(parsed) {
    return resolveCommandAttempt(parsed) || resolveCommandAttempt(parsed, true);
  }
  module.exports = resolveCommand;
});

// ../../node_modules/.pnpm/cross-spawn@7.0.6/node_modules/cross-spawn/lib/util/escape.js
var require_escape = __commonJS((exports, module) => {
  var metaCharsRegExp = /([()\][%!^"`<>&|;, *?])/g;
  function escapeCommand(arg) {
    arg = arg.replace(metaCharsRegExp, "^$1");
    return arg;
  }
  function escapeArgument(arg, doubleEscapeMetaChars) {
    arg = `${arg}`;
    arg = arg.replace(/(?=(\\+?)?)\1"/g, "$1$1\\\"");
    arg = arg.replace(/(?=(\\+?)?)\1$/, "$1$1");
    arg = `"${arg}"`;
    arg = arg.replace(metaCharsRegExp, "^$1");
    if (doubleEscapeMetaChars) {
      arg = arg.replace(metaCharsRegExp, "^$1");
    }
    return arg;
  }
  exports.command = escapeCommand;
  exports.argument = escapeArgument;
});

// ../../node_modules/.pnpm/shebang-regex@3.0.0/node_modules/shebang-regex/index.js
var require_shebang_regex = __commonJS((exports, module) => {
  module.exports = /^#!(.*)/;
});

// ../../node_modules/.pnpm/shebang-command@2.0.0/node_modules/shebang-command/index.js
var require_shebang_command = __commonJS((exports, module) => {
  var shebangRegex = require_shebang_regex();
  module.exports = (string = "") => {
    const match = string.match(shebangRegex);
    if (!match) {
      return null;
    }
    const [path, argument] = match[0].replace(/#! ?/, "").split(" ");
    const binary = path.split("/").pop();
    if (binary === "env") {
      return argument;
    }
    return argument ? `${binary} ${argument}` : binary;
  };
});

// ../../node_modules/.pnpm/cross-spawn@7.0.6/node_modules/cross-spawn/lib/util/readShebang.js
var require_readShebang = __commonJS((exports, module) => {
  var fs = __require("fs");
  var shebangCommand = require_shebang_command();
  function readShebang(command) {
    const size = 150;
    const buffer = Buffer.alloc(size);
    let fd;
    try {
      fd = fs.openSync(command, "r");
      fs.readSync(fd, buffer, 0, size, 0);
      fs.closeSync(fd);
    } catch (e) {}
    return shebangCommand(buffer.toString());
  }
  module.exports = readShebang;
});

// ../../node_modules/.pnpm/cross-spawn@7.0.6/node_modules/cross-spawn/lib/parse.js
var require_parse = __commonJS((exports, module) => {
  var path = __require("path");
  var resolveCommand = require_resolveCommand();
  var escape = require_escape();
  var readShebang = require_readShebang();
  var isWin = process.platform === "win32";
  var isExecutableRegExp = /\.(?:com|exe)$/i;
  var isCmdShimRegExp = /node_modules[\\/].bin[\\/][^\\/]+\.cmd$/i;
  function detectShebang(parsed) {
    parsed.file = resolveCommand(parsed);
    const shebang = parsed.file && readShebang(parsed.file);
    if (shebang) {
      parsed.args.unshift(parsed.file);
      parsed.command = shebang;
      return resolveCommand(parsed);
    }
    return parsed.file;
  }
  function parseNonShell(parsed) {
    if (!isWin) {
      return parsed;
    }
    const commandFile = detectShebang(parsed);
    const needsShell = !isExecutableRegExp.test(commandFile);
    if (parsed.options.forceShell || needsShell) {
      const needsDoubleEscapeMetaChars = isCmdShimRegExp.test(commandFile);
      parsed.command = path.normalize(parsed.command);
      parsed.command = escape.command(parsed.command);
      parsed.args = parsed.args.map((arg) => escape.argument(arg, needsDoubleEscapeMetaChars));
      const shellCommand = [parsed.command].concat(parsed.args).join(" ");
      parsed.args = ["/d", "/s", "/c", `"${shellCommand}"`];
      parsed.command = process.env.comspec || "cmd.exe";
      parsed.options.windowsVerbatimArguments = true;
    }
    return parsed;
  }
  function parse(command, args, options) {
    if (args && !Array.isArray(args)) {
      options = args;
      args = null;
    }
    args = args ? args.slice(0) : [];
    options = Object.assign({}, options);
    const parsed = {
      command,
      args,
      options,
      file: undefined,
      original: {
        command,
        args
      }
    };
    return options.shell ? parsed : parseNonShell(parsed);
  }
  module.exports = parse;
});

// ../../node_modules/.pnpm/cross-spawn@7.0.6/node_modules/cross-spawn/lib/enoent.js
var require_enoent = __commonJS((exports, module) => {
  var isWin = process.platform === "win32";
  function notFoundError(original, syscall) {
    return Object.assign(new Error(`${syscall} ${original.command} ENOENT`), {
      code: "ENOENT",
      errno: "ENOENT",
      syscall: `${syscall} ${original.command}`,
      path: original.command,
      spawnargs: original.args
    });
  }
  function hookChildProcess(cp, parsed) {
    if (!isWin) {
      return;
    }
    const originalEmit = cp.emit;
    cp.emit = function(name, arg1) {
      if (name === "exit") {
        const err = verifyENOENT(arg1, parsed);
        if (err) {
          return originalEmit.call(cp, "error", err);
        }
      }
      return originalEmit.apply(cp, arguments);
    };
  }
  function verifyENOENT(status, parsed) {
    if (isWin && status === 1 && !parsed.file) {
      return notFoundError(parsed.original, "spawn");
    }
    return null;
  }
  function verifyENOENTSync(status, parsed) {
    if (isWin && status === 1 && !parsed.file) {
      return notFoundError(parsed.original, "spawnSync");
    }
    return null;
  }
  module.exports = {
    hookChildProcess,
    verifyENOENT,
    verifyENOENTSync,
    notFoundError
  };
});

// ../../node_modules/.pnpm/cross-spawn@7.0.6/node_modules/cross-spawn/index.js
var require_cross_spawn = __commonJS((exports, module) => {
  var cp = __require("child_process");
  var parse = require_parse();
  var enoent = require_enoent();
  function spawn(command, args, options) {
    const parsed = parse(command, args, options);
    const spawned = cp.spawn(parsed.command, parsed.args, parsed.options);
    enoent.hookChildProcess(spawned, parsed);
    return spawned;
  }
  function spawnSync(command, args, options) {
    const parsed = parse(command, args, options);
    const result = cp.spawnSync(parsed.command, parsed.args, parsed.options);
    result.error = result.error || enoent.verifyENOENTSync(result.status, parsed);
    return result;
  }
  module.exports = spawn;
  module.exports.spawn = spawn;
  module.exports.sync = spawnSync;
  module.exports._parse = parse;
  module.exports._enoent = enoent;
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/process.js
import { spawnSync } from "child_process";
function stop(proc) {
  if (proc.exitCode !== null || proc.signalCode !== null)
    return;
  if (process.platform === "win32" && proc.pid) {
    const out = spawnSync("taskkill", ["/pid", String(proc.pid), "/T", "/F"], { windowsHide: true });
    if (!out.error && out.status === 0)
      return;
  }
  proc.kill();
}
function bindAbort(proc, signal, onAbort) {
  if (!signal)
    return () => {};
  const abort = () => {
    clear();
    stop(proc);
    onAbort?.();
  };
  const clear = () => {
    signal.removeEventListener("abort", abort);
    proc.off("exit", clear);
    proc.off("error", clear);
  };
  signal.addEventListener("abort", abort, { once: true });
  proc.on("exit", clear);
  proc.on("error", clear);
  if (signal.aborted)
    abort();
  return clear;
}
var init_process = () => {};

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/server.js
async function createOpencodeServer(options) {
  options = Object.assign({
    hostname: "127.0.0.1",
    port: 4096,
    timeout: 5000
  }, options ?? {});
  const args = [`serve`, `--hostname=${options.hostname}`, `--port=${options.port}`];
  if (options.config?.logLevel)
    args.push(`--log-level=${options.config.logLevel}`);
  const proc = import_cross_spawn.default(`opencode`, args, {
    env: {
      ...process.env,
      OPENCODE_CONFIG_CONTENT: JSON.stringify(options.config ?? {})
    }
  });
  let clear = () => {};
  const url = await new Promise((resolve3, reject) => {
    const id = setTimeout(() => {
      clear();
      stop(proc);
      reject(new Error(`Timeout waiting for server to start after ${options.timeout}ms`));
    }, options.timeout);
    let output = "";
    let resolved = false;
    proc.stdout?.on("data", (chunk) => {
      if (resolved)
        return;
      output += chunk.toString();
      const lines = output.split(`
`);
      for (const line of lines) {
        if (line.startsWith("opencode server listening")) {
          const match = line.match(/on\s+(https?:\/\/[^\s]+)/);
          if (!match) {
            clear();
            stop(proc);
            clearTimeout(id);
            reject(new Error(`Failed to parse server url from output: ${line}`));
            return;
          }
          clearTimeout(id);
          resolved = true;
          resolve3(match[1]);
          return;
        }
      }
    });
    proc.stderr?.on("data", (chunk) => {
      output += chunk.toString();
    });
    proc.on("exit", (code) => {
      clearTimeout(id);
      let msg = `Server exited with code ${code}`;
      if (output.trim()) {
        msg += `
Server output: ${output}`;
      }
      reject(new Error(msg));
    });
    proc.on("error", (error) => {
      clearTimeout(id);
      reject(error);
    });
    clear = bindAbort(proc, options.signal, () => {
      clearTimeout(id);
      reject(options.signal?.reason);
    });
  });
  return {
    url,
    close() {
      clear();
      stop(proc);
    }
  };
}
function createOpencodeTui(options) {
  const args = [];
  if (options?.project) {
    args.push(`--project=${options.project}`);
  }
  if (options?.model) {
    args.push(`--model=${options.model}`);
  }
  if (options?.session) {
    args.push(`--session=${options.session}`);
  }
  if (options?.agent) {
    args.push(`--agent=${options.agent}`);
  }
  const proc = import_cross_spawn.default(`opencode`, args, {
    stdio: "inherit",
    env: {
      ...process.env,
      OPENCODE_CONFIG_CONTENT: JSON.stringify(options?.config ?? {})
    }
  });
  const clear = bindAbort(proc, options?.signal);
  return {
    close() {
      clear();
      stop(proc);
    }
  };
}
var import_cross_spawn;
var init_server = __esm(() => {
  init_process();
  import_cross_spawn = __toESM(require_cross_spawn(), 1);
});

// ../../node_modules/.pnpm/@opencode-ai+sdk@1.14.41/node_modules/@opencode-ai/sdk/dist/index.js
var exports_dist = {};
__export(exports_dist, {
  createOpencodeTui: () => createOpencodeTui,
  createOpencodeServer: () => createOpencodeServer,
  createOpencodeClient: () => createOpencodeClient,
  createOpencode: () => createOpencode,
  OpencodeClient: () => OpencodeClient
});
async function createOpencode(options) {
  const server2 = await createOpencodeServer({
    ...options
  });
  const client3 = createOpencodeClient({
    baseUrl: server2.url
  });
  return {
    client: client3,
    server: server2
  };
}
var init_dist = __esm(() => {
  init_client2();
  init_server();
  init_client2();
  init_server();
});

// src/index.ts
import { existsSync as existsSync9, mkdirSync as mkdirSync5 } from "fs";
import { join as join14 } from "path";
// ../shared/dist/constants.js
var DEFAULT_PORT = 4096;
var PERMISSION_TIMEOUT_MS = 30000;
var AUDIT_LOG_FILE = "audit.jsonl";
var WORKSPACE_CONFIG_FILE = "openwork.json";
var SKILLS_DIR = ".opencode/skills";
var LOGS_DIR = ".opencode/logs";
var MAX_AUDIT_LINES = 1e4;
var MAX_LOG_FILE_SIZE = 10 * 1024 * 1024;
var TOKEN_BYTES = 32;
// ../shared/dist/errors.js
class AppError extends Error {
  code;
  status;
  constructor(code, message, status = 500) {
    super(message);
    this.code = code;
    this.status = status;
    this.name = "AppError";
  }
}

class NotFoundError extends AppError {
  constructor(resource, id) {
    super("NOT_FOUND", `${resource} not found: ${id}`, 404);
    this.name = "NotFoundError";
  }
}

class AuthError extends AppError {
  constructor(message = "Unauthorized") {
    super("AUTH_ERROR", message, 401);
    this.name = "AuthError";
  }
}

class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super("FORBIDDEN", message, 403);
    this.name = "ForbiddenError";
  }
}
// src/auth.ts
import { randomBytes } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join as join2 } from "path";

// src/log.ts
import { writeSync, openSync, closeSync, mkdirSync as fsMkdirSync } from "fs";
import { join } from "path";
var levelOrder = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };
var minLevel = (process.env.OPENWORK_LOG_LEVEL || "DEBUG").toUpperCase();
var logFd = null;
function initLogging(workspacePath) {
  const logDir = join(workspacePath, LOGS_DIR);
  try {
    mkdirSync(workspacePath);
  } catch {}
  try {
    mkdirSync(logDir);
  } catch {}
  const logFile = join(logDir, "openwork.log");
  if (logFd !== null)
    closeSync(logFd);
  logFd = openSync(logFile, "a");
}
function log(entry) {
  if ((levelOrder[entry.level] ?? 0) < (levelOrder[minLevel] ?? 0))
    return;
  const ts = new Date().toISOString();
  const line = { ...entry, ts };
  const formatted = JSON.stringify(line) + `
`;
  process.stdout.write(formatted);
  if (logFd !== null) {
    try {
      writeSync(logFd, formatted);
    } catch {}
  }
}
function createModuleLog(module) {
  return {
    debug: (msg, data) => log({ level: "DEBUG", module, message: msg, data }),
    info: (msg, data) => log({ level: "INFO", module, message: msg, data }),
    warn: (msg, data) => log({ level: "WARN", module, message: msg, data }),
    error: (msg, data) => log({ level: "ERROR", module, message: msg, data })
  };
}
function mkdirSync(p) {
  try {
    fsMkdirSync(p, { recursive: true });
  } catch {}
}

// src/auth.ts
var log2 = createModuleLog("auth");
var tokens = [];
function loadTokens(path) {
  const file = join2(path, ".opencode", "auth.json");
  if (existsSync(file)) {
    try {
      const data = JSON.parse(readFileSync(file, "utf-8"));
      if (Array.isArray(data))
        tokens.push(...data);
    } catch (e) {
      log2.warn("Failed to load auth tokens", e);
    }
  }
}
function saveTokens(path) {
  const dir = join2(path, ".opencode");
  try {
    writeFileSync(join2(dir, "auth.json"), JSON.stringify(tokens, null, 2));
  } catch {}
}
function initAuth(workspacePath) {
  loadTokens(workspacePath);
  if (tokens.length === 0) {
    const ownerToken = randomBytes(TOKEN_BYTES).toString("hex");
    tokens.push({ token: ownerToken, scope: "owner", label: "auto-generated" });
    saveTokens(workspacePath);
    log2.info(`Owner token generated`);
  }
}
function getOwnerToken() {
  const t = tokens.find((t2) => t2.scope === "owner");
  return t?.token ?? "";
}
function verifyToken(authHeader) {
  if (!authHeader)
    throw new AuthError("Missing authorization header");
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
  const stored = tokens.find((t) => t.token === token);
  if (!stored)
    throw new AuthError("Invalid token");
  return stored.scope;
}
var scopeHierarchy = { viewer: 0, collaborator: 1, owner: 2 };
function requireScope(scope, minimum) {
  if (scopeHierarchy[scope] < scopeHierarchy[minimum]) {
    throw new ForbiddenError(`Scope '${scope}' cannot perform this action (requires '${minimum}')`);
  }
}

// src/router.ts
var log3 = createModuleLog("router");
function corsHeaders() {
  const origin = "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400"
  };
}

class Router {
  routes = [];
  get(path, handler, minScope) {
    this.add("GET", path, handler, minScope);
  }
  post(path, handler, minScope) {
    this.add("POST", path, handler, minScope);
  }
  put(path, handler, minScope) {
    this.add("PUT", path, handler, minScope);
  }
  delete(path, handler, minScope) {
    this.add("DELETE", path, handler, minScope);
  }
  add(method, path, handler, minScope) {
    const paramNames = [];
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
      minScope
    });
  }
  async dispatch(req) {
    const url = new URL(req.url);
    const method = req.method;
    if (method === "OPTIONS") {
      const matched = this.routes.some((r) => url.pathname.match(r.pattern));
      if (matched) {
        return new Response(null, { status: 204, headers: corsHeaders() });
      }
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    for (const route of this.routes) {
      if (route.method !== method)
        continue;
      const match = url.pathname.match(route.pattern);
      if (!match)
        continue;
      const params = {};
      route.paramNames.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1]);
      });
      try {
        if (route.minScope) {
          const scope = verifyToken(req.headers.get("authorization"));
          requireScope(scope, route.minScope);
        }
        let body;
        if (method === "POST" || method === "PUT") {
          const contentType = req.headers.get("content-type") || "";
          if (contentType.includes("application/json")) {
            const text = await req.text();
            if (text.trim()) {
              try {
                body = JSON.parse(text);
              } catch {}
            }
          }
        }
        const res = await route.handler(req, params, body);
        return cors(res);
      } catch (err) {
        if (err instanceof AppError) {
          return cors(jsonResponse(err.status, { error: err.message, code: err.code }));
        }
        log3.error(`Route handler error for ${method} ${url.pathname}`, err instanceof Error ? err.message : String(err));
        return cors(jsonResponse(500, { error: err instanceof Error ? err.message : String(err) }));
      }
    }
    return cors(jsonResponse(404, { error: "Not found" }));
  }
}
function jsonResponse(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
function cors(res) {
  const headers = new Headers(res.headers);
  for (const [key, value] of Object.entries(corsHeaders())) {
    headers.set(key, value);
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers
  });
}
function sseResponse(stream) {
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      ...corsHeaders()
    }
  });
}
function ok(data) {
  return jsonResponse(200, data);
}
function created(data) {
  return jsonResponse(201, data);
}

// src/store.ts
import { Database } from "bun:sqlite";
import { join as join3 } from "path";
var log4 = createModuleLog("store");

class SessionStore {
  db;
  constructor(workspacePath) {
    const dbPath = join3(workspacePath, ".opencode", "sessions.db");
    this.db = new Database(dbPath);
    this.db.run(`CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'idle',
      created_at TEXT NOT NULL,
      token_count INTEGER NOT NULL DEFAULT 0,
      cost REAL NOT NULL DEFAULT 0,
      model TEXT NOT NULL DEFAULT 'mock'
    )`);
    log4.info("Session store initialized");
  }
  create(workspaceId) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.db.run("INSERT INTO sessions (id, workspace_id, status, created_at, token_count, cost, model) VALUES (?, ?, 'active', ?, 0, 0, 'mock')", [id, workspaceId, now]);
    return { id, workspaceId, status: "active", createdAt: now, tokenCount: 0, cost: 0, model: "mock" };
  }
  list(workspaceId) {
    const rows = this.db.query("SELECT * FROM sessions WHERE workspace_id = ? ORDER BY created_at DESC").all(workspaceId);
    return rows.map(this.mapRow);
  }
  get(id) {
    const row = this.db.query("SELECT * FROM sessions WHERE id = ?").get(id);
    return row ? this.mapRow(row) : null;
  }
  updateStatus(id, status) {
    this.db.run("UPDATE sessions SET status = ? WHERE id = ?", [status, id]);
  }
  updateUsage(id, tokenCount, cost) {
    this.db.run("UPDATE sessions SET token_count = token_count + ?, cost = cost + ? WHERE id = ?", [tokenCount, cost, id]);
  }
  close() {
    this.db.close();
  }
  mapRow(row) {
    return {
      id: row.id,
      workspaceId: row.workspace_id,
      status: row.status,
      createdAt: row.created_at,
      tokenCount: row.token_count,
      cost: row.cost,
      model: row.model
    };
  }
}

// src/audit.ts
import { openSync as openSync2, writeSync as writeSync2, closeSync as closeSync2, existsSync as existsSync2, mkdirSync as mkdirSync2, readFileSync as readFileSync2 } from "fs";
import { join as join4 } from "path";
var log5 = createModuleLog("audit");

class AuditStore {
  fd = null;
  path;
  constructor(workspacePath) {
    const dir = join4(workspacePath, ".opencode");
    if (!existsSync2(dir))
      mkdirSync2(dir, { recursive: true });
    this.path = join4(dir, AUDIT_LOG_FILE);
    this.fd = openSync2(this.path, "a");
    log5.info("Audit store initialized");
  }
  append(entry) {
    const line = JSON.stringify(entry) + `
`;
    if (this.fd !== null) {
      try {
        writeSync2(this.fd, line);
      } catch {}
    }
  }
  read(limit = 50, offset = 0) {
    if (!existsSync2(this.path))
      return [];
    const content = readFileSync2(this.path, "utf-8").trim();
    if (!content)
      return [];
    const lines = content.split(`
`);
    const total = Math.min(lines.length, MAX_AUDIT_LINES);
    const start = Math.max(0, total - limit - offset);
    const end = total - offset;
    return lines.slice(Math.max(0, start), Math.max(0, end)).map((l) => JSON.parse(l));
  }
  close() {
    if (this.fd !== null)
      closeSync2(this.fd);
  }
}

// ../../node_modules/.pnpm/chokidar@4.0.3/node_modules/chokidar/esm/index.js
import { stat as statcb } from "fs";
import { stat as stat3, readdir as readdir2 } from "fs/promises";
import { EventEmitter } from "events";
import * as sysPath2 from "path";

// ../../node_modules/.pnpm/readdirp@4.1.2/node_modules/readdirp/esm/index.js
import { stat, lstat, readdir, realpath } from "fs/promises";
import { Readable } from "stream";
import { resolve as presolve, relative as prelative, join as pjoin, sep as psep } from "path";
var EntryTypes = {
  FILE_TYPE: "files",
  DIR_TYPE: "directories",
  FILE_DIR_TYPE: "files_directories",
  EVERYTHING_TYPE: "all"
};
var defaultOptions = {
  root: ".",
  fileFilter: (_entryInfo) => true,
  directoryFilter: (_entryInfo) => true,
  type: EntryTypes.FILE_TYPE,
  lstat: false,
  depth: 2147483648,
  alwaysStat: false,
  highWaterMark: 4096
};
Object.freeze(defaultOptions);
var RECURSIVE_ERROR_CODE = "READDIRP_RECURSIVE_ERROR";
var NORMAL_FLOW_ERRORS = new Set(["ENOENT", "EPERM", "EACCES", "ELOOP", RECURSIVE_ERROR_CODE]);
var ALL_TYPES = [
  EntryTypes.DIR_TYPE,
  EntryTypes.EVERYTHING_TYPE,
  EntryTypes.FILE_DIR_TYPE,
  EntryTypes.FILE_TYPE
];
var DIR_TYPES = new Set([
  EntryTypes.DIR_TYPE,
  EntryTypes.EVERYTHING_TYPE,
  EntryTypes.FILE_DIR_TYPE
]);
var FILE_TYPES = new Set([
  EntryTypes.EVERYTHING_TYPE,
  EntryTypes.FILE_DIR_TYPE,
  EntryTypes.FILE_TYPE
]);
var isNormalFlowError = (error) => NORMAL_FLOW_ERRORS.has(error.code);
var wantBigintFsStats = process.platform === "win32";
var emptyFn = (_entryInfo) => true;
var normalizeFilter = (filter) => {
  if (filter === undefined)
    return emptyFn;
  if (typeof filter === "function")
    return filter;
  if (typeof filter === "string") {
    const fl = filter.trim();
    return (entry) => entry.basename === fl;
  }
  if (Array.isArray(filter)) {
    const trItems = filter.map((item) => item.trim());
    return (entry) => trItems.some((f) => entry.basename === f);
  }
  return emptyFn;
};

class ReaddirpStream extends Readable {
  constructor(options = {}) {
    super({
      objectMode: true,
      autoDestroy: true,
      highWaterMark: options.highWaterMark
    });
    const opts = { ...defaultOptions, ...options };
    const { root, type } = opts;
    this._fileFilter = normalizeFilter(opts.fileFilter);
    this._directoryFilter = normalizeFilter(opts.directoryFilter);
    const statMethod = opts.lstat ? lstat : stat;
    if (wantBigintFsStats) {
      this._stat = (path) => statMethod(path, { bigint: true });
    } else {
      this._stat = statMethod;
    }
    this._maxDepth = opts.depth ?? defaultOptions.depth;
    this._wantsDir = type ? DIR_TYPES.has(type) : false;
    this._wantsFile = type ? FILE_TYPES.has(type) : false;
    this._wantsEverything = type === EntryTypes.EVERYTHING_TYPE;
    this._root = presolve(root);
    this._isDirent = !opts.alwaysStat;
    this._statsProp = this._isDirent ? "dirent" : "stats";
    this._rdOptions = { encoding: "utf8", withFileTypes: this._isDirent };
    this.parents = [this._exploreDir(root, 1)];
    this.reading = false;
    this.parent = undefined;
  }
  async _read(batch) {
    if (this.reading)
      return;
    this.reading = true;
    try {
      while (!this.destroyed && batch > 0) {
        const par = this.parent;
        const fil = par && par.files;
        if (fil && fil.length > 0) {
          const { path, depth } = par;
          const slice = fil.splice(0, batch).map((dirent) => this._formatEntry(dirent, path));
          const awaited = await Promise.all(slice);
          for (const entry of awaited) {
            if (!entry)
              continue;
            if (this.destroyed)
              return;
            const entryType = await this._getEntryType(entry);
            if (entryType === "directory" && this._directoryFilter(entry)) {
              if (depth <= this._maxDepth) {
                this.parents.push(this._exploreDir(entry.fullPath, depth + 1));
              }
              if (this._wantsDir) {
                this.push(entry);
                batch--;
              }
            } else if ((entryType === "file" || this._includeAsFile(entry)) && this._fileFilter(entry)) {
              if (this._wantsFile) {
                this.push(entry);
                batch--;
              }
            }
          }
        } else {
          const parent = this.parents.pop();
          if (!parent) {
            this.push(null);
            break;
          }
          this.parent = await parent;
          if (this.destroyed)
            return;
        }
      }
    } catch (error) {
      this.destroy(error);
    } finally {
      this.reading = false;
    }
  }
  async _exploreDir(path, depth) {
    let files;
    try {
      files = await readdir(path, this._rdOptions);
    } catch (error) {
      this._onError(error);
    }
    return { files, depth, path };
  }
  async _formatEntry(dirent, path) {
    let entry;
    const basename = this._isDirent ? dirent.name : dirent;
    try {
      const fullPath = presolve(pjoin(path, basename));
      entry = { path: prelative(this._root, fullPath), fullPath, basename };
      entry[this._statsProp] = this._isDirent ? dirent : await this._stat(fullPath);
    } catch (err) {
      this._onError(err);
      return;
    }
    return entry;
  }
  _onError(err) {
    if (isNormalFlowError(err) && !this.destroyed) {
      this.emit("warn", err);
    } else {
      this.destroy(err);
    }
  }
  async _getEntryType(entry) {
    if (!entry && this._statsProp in entry) {
      return "";
    }
    const stats = entry[this._statsProp];
    if (stats.isFile())
      return "file";
    if (stats.isDirectory())
      return "directory";
    if (stats && stats.isSymbolicLink()) {
      const full = entry.fullPath;
      try {
        const entryRealPath = await realpath(full);
        const entryRealPathStats = await lstat(entryRealPath);
        if (entryRealPathStats.isFile()) {
          return "file";
        }
        if (entryRealPathStats.isDirectory()) {
          const len = entryRealPath.length;
          if (full.startsWith(entryRealPath) && full.substr(len, 1) === psep) {
            const recursiveError = new Error(`Circular symlink detected: "${full}" points to "${entryRealPath}"`);
            recursiveError.code = RECURSIVE_ERROR_CODE;
            return this._onError(recursiveError);
          }
          return "directory";
        }
      } catch (error) {
        this._onError(error);
        return "";
      }
    }
  }
  _includeAsFile(entry) {
    const stats = entry && entry[this._statsProp];
    return stats && this._wantsEverything && !stats.isDirectory();
  }
}
function readdirp(root, options = {}) {
  let type = options.entryType || options.type;
  if (type === "both")
    type = EntryTypes.FILE_DIR_TYPE;
  if (type)
    options.type = type;
  if (!root) {
    throw new Error("readdirp: root argument is required. Usage: readdirp(root, options)");
  } else if (typeof root !== "string") {
    throw new TypeError("readdirp: root argument must be a string. Usage: readdirp(root, options)");
  } else if (type && !ALL_TYPES.includes(type)) {
    throw new Error(`readdirp: Invalid type passed. Use one of ${ALL_TYPES.join(", ")}`);
  }
  options.root = root;
  return new ReaddirpStream(options);
}

// ../../node_modules/.pnpm/chokidar@4.0.3/node_modules/chokidar/esm/handler.js
import { watchFile, unwatchFile, watch as fs_watch } from "fs";
import { open, stat as stat2, lstat as lstat2, realpath as fsrealpath } from "fs/promises";
import * as sysPath from "path";
import { type as osType } from "os";
var STR_DATA = "data";
var STR_END = "end";
var STR_CLOSE = "close";
var EMPTY_FN = () => {};
var pl = process.platform;
var isWindows = pl === "win32";
var isMacos = pl === "darwin";
var isLinux = pl === "linux";
var isFreeBSD = pl === "freebsd";
var isIBMi = osType() === "OS400";
var EVENTS = {
  ALL: "all",
  READY: "ready",
  ADD: "add",
  CHANGE: "change",
  ADD_DIR: "addDir",
  UNLINK: "unlink",
  UNLINK_DIR: "unlinkDir",
  RAW: "raw",
  ERROR: "error"
};
var EV = EVENTS;
var THROTTLE_MODE_WATCH = "watch";
var statMethods = { lstat: lstat2, stat: stat2 };
var KEY_LISTENERS = "listeners";
var KEY_ERR = "errHandlers";
var KEY_RAW = "rawEmitters";
var HANDLER_KEYS = [KEY_LISTENERS, KEY_ERR, KEY_RAW];
var binaryExtensions = new Set([
  "3dm",
  "3ds",
  "3g2",
  "3gp",
  "7z",
  "a",
  "aac",
  "adp",
  "afdesign",
  "afphoto",
  "afpub",
  "ai",
  "aif",
  "aiff",
  "alz",
  "ape",
  "apk",
  "appimage",
  "ar",
  "arj",
  "asf",
  "au",
  "avi",
  "bak",
  "baml",
  "bh",
  "bin",
  "bk",
  "bmp",
  "btif",
  "bz2",
  "bzip2",
  "cab",
  "caf",
  "cgm",
  "class",
  "cmx",
  "cpio",
  "cr2",
  "cur",
  "dat",
  "dcm",
  "deb",
  "dex",
  "djvu",
  "dll",
  "dmg",
  "dng",
  "doc",
  "docm",
  "docx",
  "dot",
  "dotm",
  "dra",
  "DS_Store",
  "dsk",
  "dts",
  "dtshd",
  "dvb",
  "dwg",
  "dxf",
  "ecelp4800",
  "ecelp7470",
  "ecelp9600",
  "egg",
  "eol",
  "eot",
  "epub",
  "exe",
  "f4v",
  "fbs",
  "fh",
  "fla",
  "flac",
  "flatpak",
  "fli",
  "flv",
  "fpx",
  "fst",
  "fvt",
  "g3",
  "gh",
  "gif",
  "graffle",
  "gz",
  "gzip",
  "h261",
  "h263",
  "h264",
  "icns",
  "ico",
  "ief",
  "img",
  "ipa",
  "iso",
  "jar",
  "jpeg",
  "jpg",
  "jpgv",
  "jpm",
  "jxr",
  "key",
  "ktx",
  "lha",
  "lib",
  "lvp",
  "lz",
  "lzh",
  "lzma",
  "lzo",
  "m3u",
  "m4a",
  "m4v",
  "mar",
  "mdi",
  "mht",
  "mid",
  "midi",
  "mj2",
  "mka",
  "mkv",
  "mmr",
  "mng",
  "mobi",
  "mov",
  "movie",
  "mp3",
  "mp4",
  "mp4a",
  "mpeg",
  "mpg",
  "mpga",
  "mxu",
  "nef",
  "npx",
  "numbers",
  "nupkg",
  "o",
  "odp",
  "ods",
  "odt",
  "oga",
  "ogg",
  "ogv",
  "otf",
  "ott",
  "pages",
  "pbm",
  "pcx",
  "pdb",
  "pdf",
  "pea",
  "pgm",
  "pic",
  "png",
  "pnm",
  "pot",
  "potm",
  "potx",
  "ppa",
  "ppam",
  "ppm",
  "pps",
  "ppsm",
  "ppsx",
  "ppt",
  "pptm",
  "pptx",
  "psd",
  "pya",
  "pyc",
  "pyo",
  "pyv",
  "qt",
  "rar",
  "ras",
  "raw",
  "resources",
  "rgb",
  "rip",
  "rlc",
  "rmf",
  "rmvb",
  "rpm",
  "rtf",
  "rz",
  "s3m",
  "s7z",
  "scpt",
  "sgi",
  "shar",
  "snap",
  "sil",
  "sketch",
  "slk",
  "smv",
  "snk",
  "so",
  "stl",
  "suo",
  "sub",
  "swf",
  "tar",
  "tbz",
  "tbz2",
  "tga",
  "tgz",
  "thmx",
  "tif",
  "tiff",
  "tlz",
  "ttc",
  "ttf",
  "txz",
  "udf",
  "uvh",
  "uvi",
  "uvm",
  "uvp",
  "uvs",
  "uvu",
  "viv",
  "vob",
  "war",
  "wav",
  "wax",
  "wbmp",
  "wdp",
  "weba",
  "webm",
  "webp",
  "whl",
  "wim",
  "wm",
  "wma",
  "wmv",
  "wmx",
  "woff",
  "woff2",
  "wrm",
  "wvx",
  "xbm",
  "xif",
  "xla",
  "xlam",
  "xls",
  "xlsb",
  "xlsm",
  "xlsx",
  "xlt",
  "xltm",
  "xltx",
  "xm",
  "xmind",
  "xpi",
  "xpm",
  "xwd",
  "xz",
  "z",
  "zip",
  "zipx"
]);
var isBinaryPath = (filePath) => binaryExtensions.has(sysPath.extname(filePath).slice(1).toLowerCase());
var foreach = (val, fn) => {
  if (val instanceof Set) {
    val.forEach(fn);
  } else {
    fn(val);
  }
};
var addAndConvert = (main, prop, item) => {
  let container = main[prop];
  if (!(container instanceof Set)) {
    main[prop] = container = new Set([container]);
  }
  container.add(item);
};
var clearItem = (cont) => (key) => {
  const set = cont[key];
  if (set instanceof Set) {
    set.clear();
  } else {
    delete cont[key];
  }
};
var delFromSet = (main, prop, item) => {
  const container = main[prop];
  if (container instanceof Set) {
    container.delete(item);
  } else if (container === item) {
    delete main[prop];
  }
};
var isEmptySet = (val) => val instanceof Set ? val.size === 0 : !val;
var FsWatchInstances = new Map;
function createFsWatchInstance(path, options, listener, errHandler, emitRaw) {
  const handleEvent = (rawEvent, evPath) => {
    listener(path);
    emitRaw(rawEvent, evPath, { watchedPath: path });
    if (evPath && path !== evPath) {
      fsWatchBroadcast(sysPath.resolve(path, evPath), KEY_LISTENERS, sysPath.join(path, evPath));
    }
  };
  try {
    return fs_watch(path, {
      persistent: options.persistent
    }, handleEvent);
  } catch (error) {
    errHandler(error);
    return;
  }
}
var fsWatchBroadcast = (fullPath, listenerType, val1, val2, val3) => {
  const cont = FsWatchInstances.get(fullPath);
  if (!cont)
    return;
  foreach(cont[listenerType], (listener) => {
    listener(val1, val2, val3);
  });
};
var setFsWatchListener = (path, fullPath, options, handlers) => {
  const { listener, errHandler, rawEmitter } = handlers;
  let cont = FsWatchInstances.get(fullPath);
  let watcher;
  if (!options.persistent) {
    watcher = createFsWatchInstance(path, options, listener, errHandler, rawEmitter);
    if (!watcher)
      return;
    return watcher.close.bind(watcher);
  }
  if (cont) {
    addAndConvert(cont, KEY_LISTENERS, listener);
    addAndConvert(cont, KEY_ERR, errHandler);
    addAndConvert(cont, KEY_RAW, rawEmitter);
  } else {
    watcher = createFsWatchInstance(path, options, fsWatchBroadcast.bind(null, fullPath, KEY_LISTENERS), errHandler, fsWatchBroadcast.bind(null, fullPath, KEY_RAW));
    if (!watcher)
      return;
    watcher.on(EV.ERROR, async (error) => {
      const broadcastErr = fsWatchBroadcast.bind(null, fullPath, KEY_ERR);
      if (cont)
        cont.watcherUnusable = true;
      if (isWindows && error.code === "EPERM") {
        try {
          const fd = await open(path, "r");
          await fd.close();
          broadcastErr(error);
        } catch (err) {}
      } else {
        broadcastErr(error);
      }
    });
    cont = {
      listeners: listener,
      errHandlers: errHandler,
      rawEmitters: rawEmitter,
      watcher
    };
    FsWatchInstances.set(fullPath, cont);
  }
  return () => {
    delFromSet(cont, KEY_LISTENERS, listener);
    delFromSet(cont, KEY_ERR, errHandler);
    delFromSet(cont, KEY_RAW, rawEmitter);
    if (isEmptySet(cont.listeners)) {
      cont.watcher.close();
      FsWatchInstances.delete(fullPath);
      HANDLER_KEYS.forEach(clearItem(cont));
      cont.watcher = undefined;
      Object.freeze(cont);
    }
  };
};
var FsWatchFileInstances = new Map;
var setFsWatchFileListener = (path, fullPath, options, handlers) => {
  const { listener, rawEmitter } = handlers;
  let cont = FsWatchFileInstances.get(fullPath);
  const copts = cont && cont.options;
  if (copts && (copts.persistent < options.persistent || copts.interval > options.interval)) {
    unwatchFile(fullPath);
    cont = undefined;
  }
  if (cont) {
    addAndConvert(cont, KEY_LISTENERS, listener);
    addAndConvert(cont, KEY_RAW, rawEmitter);
  } else {
    cont = {
      listeners: listener,
      rawEmitters: rawEmitter,
      options,
      watcher: watchFile(fullPath, options, (curr, prev) => {
        foreach(cont.rawEmitters, (rawEmitter2) => {
          rawEmitter2(EV.CHANGE, fullPath, { curr, prev });
        });
        const currmtime = curr.mtimeMs;
        if (curr.size !== prev.size || currmtime > prev.mtimeMs || currmtime === 0) {
          foreach(cont.listeners, (listener2) => listener2(path, curr));
        }
      })
    };
    FsWatchFileInstances.set(fullPath, cont);
  }
  return () => {
    delFromSet(cont, KEY_LISTENERS, listener);
    delFromSet(cont, KEY_RAW, rawEmitter);
    if (isEmptySet(cont.listeners)) {
      FsWatchFileInstances.delete(fullPath);
      unwatchFile(fullPath);
      cont.options = cont.watcher = undefined;
      Object.freeze(cont);
    }
  };
};

class NodeFsHandler {
  constructor(fsW) {
    this.fsw = fsW;
    this._boundHandleError = (error) => fsW._handleError(error);
  }
  _watchWithNodeFs(path, listener) {
    const opts = this.fsw.options;
    const directory = sysPath.dirname(path);
    const basename2 = sysPath.basename(path);
    const parent = this.fsw._getWatchedDir(directory);
    parent.add(basename2);
    const absolutePath = sysPath.resolve(path);
    const options = {
      persistent: opts.persistent
    };
    if (!listener)
      listener = EMPTY_FN;
    let closer;
    if (opts.usePolling) {
      const enableBin = opts.interval !== opts.binaryInterval;
      options.interval = enableBin && isBinaryPath(basename2) ? opts.binaryInterval : opts.interval;
      closer = setFsWatchFileListener(path, absolutePath, options, {
        listener,
        rawEmitter: this.fsw._emitRaw
      });
    } else {
      closer = setFsWatchListener(path, absolutePath, options, {
        listener,
        errHandler: this._boundHandleError,
        rawEmitter: this.fsw._emitRaw
      });
    }
    return closer;
  }
  _handleFile(file, stats, initialAdd) {
    if (this.fsw.closed) {
      return;
    }
    const dirname2 = sysPath.dirname(file);
    const basename2 = sysPath.basename(file);
    const parent = this.fsw._getWatchedDir(dirname2);
    let prevStats = stats;
    if (parent.has(basename2))
      return;
    const listener = async (path, newStats) => {
      if (!this.fsw._throttle(THROTTLE_MODE_WATCH, file, 5))
        return;
      if (!newStats || newStats.mtimeMs === 0) {
        try {
          const newStats2 = await stat2(file);
          if (this.fsw.closed)
            return;
          const at = newStats2.atimeMs;
          const mt = newStats2.mtimeMs;
          if (!at || at <= mt || mt !== prevStats.mtimeMs) {
            this.fsw._emit(EV.CHANGE, file, newStats2);
          }
          if ((isMacos || isLinux || isFreeBSD) && prevStats.ino !== newStats2.ino) {
            this.fsw._closeFile(path);
            prevStats = newStats2;
            const closer2 = this._watchWithNodeFs(file, listener);
            if (closer2)
              this.fsw._addPathCloser(path, closer2);
          } else {
            prevStats = newStats2;
          }
        } catch (error) {
          this.fsw._remove(dirname2, basename2);
        }
      } else if (parent.has(basename2)) {
        const at = newStats.atimeMs;
        const mt = newStats.mtimeMs;
        if (!at || at <= mt || mt !== prevStats.mtimeMs) {
          this.fsw._emit(EV.CHANGE, file, newStats);
        }
        prevStats = newStats;
      }
    };
    const closer = this._watchWithNodeFs(file, listener);
    if (!(initialAdd && this.fsw.options.ignoreInitial) && this.fsw._isntIgnored(file)) {
      if (!this.fsw._throttle(EV.ADD, file, 0))
        return;
      this.fsw._emit(EV.ADD, file, stats);
    }
    return closer;
  }
  async _handleSymlink(entry, directory, path, item) {
    if (this.fsw.closed) {
      return;
    }
    const full = entry.fullPath;
    const dir = this.fsw._getWatchedDir(directory);
    if (!this.fsw.options.followSymlinks) {
      this.fsw._incrReadyCount();
      let linkPath;
      try {
        linkPath = await fsrealpath(path);
      } catch (e) {
        this.fsw._emitReady();
        return true;
      }
      if (this.fsw.closed)
        return;
      if (dir.has(item)) {
        if (this.fsw._symlinkPaths.get(full) !== linkPath) {
          this.fsw._symlinkPaths.set(full, linkPath);
          this.fsw._emit(EV.CHANGE, path, entry.stats);
        }
      } else {
        dir.add(item);
        this.fsw._symlinkPaths.set(full, linkPath);
        this.fsw._emit(EV.ADD, path, entry.stats);
      }
      this.fsw._emitReady();
      return true;
    }
    if (this.fsw._symlinkPaths.has(full)) {
      return true;
    }
    this.fsw._symlinkPaths.set(full, true);
  }
  _handleRead(directory, initialAdd, wh, target, dir, depth, throttler) {
    directory = sysPath.join(directory, "");
    throttler = this.fsw._throttle("readdir", directory, 1000);
    if (!throttler)
      return;
    const previous = this.fsw._getWatchedDir(wh.path);
    const current = new Set;
    let stream = this.fsw._readdirp(directory, {
      fileFilter: (entry) => wh.filterPath(entry),
      directoryFilter: (entry) => wh.filterDir(entry)
    });
    if (!stream)
      return;
    stream.on(STR_DATA, async (entry) => {
      if (this.fsw.closed) {
        stream = undefined;
        return;
      }
      const item = entry.path;
      let path = sysPath.join(directory, item);
      current.add(item);
      if (entry.stats.isSymbolicLink() && await this._handleSymlink(entry, directory, path, item)) {
        return;
      }
      if (this.fsw.closed) {
        stream = undefined;
        return;
      }
      if (item === target || !target && !previous.has(item)) {
        this.fsw._incrReadyCount();
        path = sysPath.join(dir, sysPath.relative(dir, path));
        this._addToNodeFs(path, initialAdd, wh, depth + 1);
      }
    }).on(EV.ERROR, this._boundHandleError);
    return new Promise((resolve2, reject) => {
      if (!stream)
        return reject();
      stream.once(STR_END, () => {
        if (this.fsw.closed) {
          stream = undefined;
          return;
        }
        const wasThrottled = throttler ? throttler.clear() : false;
        resolve2(undefined);
        previous.getChildren().filter((item) => {
          return item !== directory && !current.has(item);
        }).forEach((item) => {
          this.fsw._remove(directory, item);
        });
        stream = undefined;
        if (wasThrottled)
          this._handleRead(directory, false, wh, target, dir, depth, throttler);
      });
    });
  }
  async _handleDir(dir, stats, initialAdd, depth, target, wh, realpath2) {
    const parentDir = this.fsw._getWatchedDir(sysPath.dirname(dir));
    const tracked = parentDir.has(sysPath.basename(dir));
    if (!(initialAdd && this.fsw.options.ignoreInitial) && !target && !tracked) {
      this.fsw._emit(EV.ADD_DIR, dir, stats);
    }
    parentDir.add(sysPath.basename(dir));
    this.fsw._getWatchedDir(dir);
    let throttler;
    let closer;
    const oDepth = this.fsw.options.depth;
    if ((oDepth == null || depth <= oDepth) && !this.fsw._symlinkPaths.has(realpath2)) {
      if (!target) {
        await this._handleRead(dir, initialAdd, wh, target, dir, depth, throttler);
        if (this.fsw.closed)
          return;
      }
      closer = this._watchWithNodeFs(dir, (dirPath, stats2) => {
        if (stats2 && stats2.mtimeMs === 0)
          return;
        this._handleRead(dirPath, false, wh, target, dir, depth, throttler);
      });
    }
    return closer;
  }
  async _addToNodeFs(path, initialAdd, priorWh, depth, target) {
    const ready = this.fsw._emitReady;
    if (this.fsw._isIgnored(path) || this.fsw.closed) {
      ready();
      return false;
    }
    const wh = this.fsw._getWatchHelpers(path);
    if (priorWh) {
      wh.filterPath = (entry) => priorWh.filterPath(entry);
      wh.filterDir = (entry) => priorWh.filterDir(entry);
    }
    try {
      const stats = await statMethods[wh.statMethod](wh.watchPath);
      if (this.fsw.closed)
        return;
      if (this.fsw._isIgnored(wh.watchPath, stats)) {
        ready();
        return false;
      }
      const follow = this.fsw.options.followSymlinks;
      let closer;
      if (stats.isDirectory()) {
        const absPath = sysPath.resolve(path);
        const targetPath = follow ? await fsrealpath(path) : path;
        if (this.fsw.closed)
          return;
        closer = await this._handleDir(wh.watchPath, stats, initialAdd, depth, target, wh, targetPath);
        if (this.fsw.closed)
          return;
        if (absPath !== targetPath && targetPath !== undefined) {
          this.fsw._symlinkPaths.set(absPath, targetPath);
        }
      } else if (stats.isSymbolicLink()) {
        const targetPath = follow ? await fsrealpath(path) : path;
        if (this.fsw.closed)
          return;
        const parent = sysPath.dirname(wh.watchPath);
        this.fsw._getWatchedDir(parent).add(wh.watchPath);
        this.fsw._emit(EV.ADD, wh.watchPath, stats);
        closer = await this._handleDir(parent, stats, initialAdd, depth, path, wh, targetPath);
        if (this.fsw.closed)
          return;
        if (targetPath !== undefined) {
          this.fsw._symlinkPaths.set(sysPath.resolve(path), targetPath);
        }
      } else {
        closer = this._handleFile(wh.watchPath, stats, initialAdd);
      }
      ready();
      if (closer)
        this.fsw._addPathCloser(path, closer);
      return false;
    } catch (error) {
      if (this.fsw._handleError(error)) {
        ready();
        return path;
      }
    }
  }
}

// ../../node_modules/.pnpm/chokidar@4.0.3/node_modules/chokidar/esm/index.js
/*! chokidar - MIT License (c) 2012 Paul Miller (paulmillr.com) */
var SLASH = "/";
var SLASH_SLASH = "//";
var ONE_DOT = ".";
var TWO_DOTS = "..";
var STRING_TYPE = "string";
var BACK_SLASH_RE = /\\/g;
var DOUBLE_SLASH_RE = /\/\//;
var DOT_RE = /\..*\.(sw[px])$|~$|\.subl.*\.tmp/;
var REPLACER_RE = /^\.[/\\]/;
function arrify(item) {
  return Array.isArray(item) ? item : [item];
}
var isMatcherObject = (matcher) => typeof matcher === "object" && matcher !== null && !(matcher instanceof RegExp);
function createPattern(matcher) {
  if (typeof matcher === "function")
    return matcher;
  if (typeof matcher === "string")
    return (string) => matcher === string;
  if (matcher instanceof RegExp)
    return (string) => matcher.test(string);
  if (typeof matcher === "object" && matcher !== null) {
    return (string) => {
      if (matcher.path === string)
        return true;
      if (matcher.recursive) {
        const relative3 = sysPath2.relative(matcher.path, string);
        if (!relative3) {
          return false;
        }
        return !relative3.startsWith("..") && !sysPath2.isAbsolute(relative3);
      }
      return false;
    };
  }
  return () => false;
}
function normalizePath(path) {
  if (typeof path !== "string")
    throw new Error("string expected");
  path = sysPath2.normalize(path);
  path = path.replace(/\\/g, "/");
  let prepend = false;
  if (path.startsWith("//"))
    prepend = true;
  const DOUBLE_SLASH_RE2 = /\/\//;
  while (path.match(DOUBLE_SLASH_RE2))
    path = path.replace(DOUBLE_SLASH_RE2, "/");
  if (prepend)
    path = "/" + path;
  return path;
}
function matchPatterns(patterns, testString, stats) {
  const path = normalizePath(testString);
  for (let index = 0;index < patterns.length; index++) {
    const pattern = patterns[index];
    if (pattern(path, stats)) {
      return true;
    }
  }
  return false;
}
function anymatch(matchers, testString) {
  if (matchers == null) {
    throw new TypeError("anymatch: specify first argument");
  }
  const matchersArray = arrify(matchers);
  const patterns = matchersArray.map((matcher) => createPattern(matcher));
  if (testString == null) {
    return (testString2, stats) => {
      return matchPatterns(patterns, testString2, stats);
    };
  }
  return matchPatterns(patterns, testString);
}
var unifyPaths = (paths_) => {
  const paths = arrify(paths_).flat();
  if (!paths.every((p) => typeof p === STRING_TYPE)) {
    throw new TypeError(`Non-string provided as watch path: ${paths}`);
  }
  return paths.map(normalizePathToUnix);
};
var toUnix = (string) => {
  let str = string.replace(BACK_SLASH_RE, SLASH);
  let prepend = false;
  if (str.startsWith(SLASH_SLASH)) {
    prepend = true;
  }
  while (str.match(DOUBLE_SLASH_RE)) {
    str = str.replace(DOUBLE_SLASH_RE, SLASH);
  }
  if (prepend) {
    str = SLASH + str;
  }
  return str;
};
var normalizePathToUnix = (path) => toUnix(sysPath2.normalize(toUnix(path)));
var normalizeIgnored = (cwd = "") => (path) => {
  if (typeof path === "string") {
    return normalizePathToUnix(sysPath2.isAbsolute(path) ? path : sysPath2.join(cwd, path));
  } else {
    return path;
  }
};
var getAbsolutePath = (path, cwd) => {
  if (sysPath2.isAbsolute(path)) {
    return path;
  }
  return sysPath2.join(cwd, path);
};
var EMPTY_SET = Object.freeze(new Set);

class DirEntry {
  constructor(dir, removeWatcher) {
    this.path = dir;
    this._removeWatcher = removeWatcher;
    this.items = new Set;
  }
  add(item) {
    const { items } = this;
    if (!items)
      return;
    if (item !== ONE_DOT && item !== TWO_DOTS)
      items.add(item);
  }
  async remove(item) {
    const { items } = this;
    if (!items)
      return;
    items.delete(item);
    if (items.size > 0)
      return;
    const dir = this.path;
    try {
      await readdir2(dir);
    } catch (err) {
      if (this._removeWatcher) {
        this._removeWatcher(sysPath2.dirname(dir), sysPath2.basename(dir));
      }
    }
  }
  has(item) {
    const { items } = this;
    if (!items)
      return;
    return items.has(item);
  }
  getChildren() {
    const { items } = this;
    if (!items)
      return [];
    return [...items.values()];
  }
  dispose() {
    this.items.clear();
    this.path = "";
    this._removeWatcher = EMPTY_FN;
    this.items = EMPTY_SET;
    Object.freeze(this);
  }
}
var STAT_METHOD_F = "stat";
var STAT_METHOD_L = "lstat";

class WatchHelper {
  constructor(path, follow, fsw) {
    this.fsw = fsw;
    const watchPath = path;
    this.path = path = path.replace(REPLACER_RE, "");
    this.watchPath = watchPath;
    this.fullWatchPath = sysPath2.resolve(watchPath);
    this.dirParts = [];
    this.dirParts.forEach((parts) => {
      if (parts.length > 1)
        parts.pop();
    });
    this.followSymlinks = follow;
    this.statMethod = follow ? STAT_METHOD_F : STAT_METHOD_L;
  }
  entryPath(entry) {
    return sysPath2.join(this.watchPath, sysPath2.relative(this.watchPath, entry.fullPath));
  }
  filterPath(entry) {
    const { stats } = entry;
    if (stats && stats.isSymbolicLink())
      return this.filterDir(entry);
    const resolvedPath = this.entryPath(entry);
    return this.fsw._isntIgnored(resolvedPath, stats) && this.fsw._hasReadPermissions(stats);
  }
  filterDir(entry) {
    return this.fsw._isntIgnored(this.entryPath(entry), entry.stats);
  }
}

class FSWatcher extends EventEmitter {
  constructor(_opts = {}) {
    super();
    this.closed = false;
    this._closers = new Map;
    this._ignoredPaths = new Set;
    this._throttled = new Map;
    this._streams = new Set;
    this._symlinkPaths = new Map;
    this._watched = new Map;
    this._pendingWrites = new Map;
    this._pendingUnlinks = new Map;
    this._readyCount = 0;
    this._readyEmitted = false;
    const awf = _opts.awaitWriteFinish;
    const DEF_AWF = { stabilityThreshold: 2000, pollInterval: 100 };
    const opts = {
      persistent: true,
      ignoreInitial: false,
      ignorePermissionErrors: false,
      interval: 100,
      binaryInterval: 300,
      followSymlinks: true,
      usePolling: false,
      atomic: true,
      ..._opts,
      ignored: _opts.ignored ? arrify(_opts.ignored) : arrify([]),
      awaitWriteFinish: awf === true ? DEF_AWF : typeof awf === "object" ? { ...DEF_AWF, ...awf } : false
    };
    if (isIBMi)
      opts.usePolling = true;
    if (opts.atomic === undefined)
      opts.atomic = !opts.usePolling;
    const envPoll = process.env.CHOKIDAR_USEPOLLING;
    if (envPoll !== undefined) {
      const envLower = envPoll.toLowerCase();
      if (envLower === "false" || envLower === "0")
        opts.usePolling = false;
      else if (envLower === "true" || envLower === "1")
        opts.usePolling = true;
      else
        opts.usePolling = !!envLower;
    }
    const envInterval = process.env.CHOKIDAR_INTERVAL;
    if (envInterval)
      opts.interval = Number.parseInt(envInterval, 10);
    let readyCalls = 0;
    this._emitReady = () => {
      readyCalls++;
      if (readyCalls >= this._readyCount) {
        this._emitReady = EMPTY_FN;
        this._readyEmitted = true;
        process.nextTick(() => this.emit(EVENTS.READY));
      }
    };
    this._emitRaw = (...args) => this.emit(EVENTS.RAW, ...args);
    this._boundRemove = this._remove.bind(this);
    this.options = opts;
    this._nodeFsHandler = new NodeFsHandler(this);
    Object.freeze(opts);
  }
  _addIgnoredPath(matcher) {
    if (isMatcherObject(matcher)) {
      for (const ignored of this._ignoredPaths) {
        if (isMatcherObject(ignored) && ignored.path === matcher.path && ignored.recursive === matcher.recursive) {
          return;
        }
      }
    }
    this._ignoredPaths.add(matcher);
  }
  _removeIgnoredPath(matcher) {
    this._ignoredPaths.delete(matcher);
    if (typeof matcher === "string") {
      for (const ignored of this._ignoredPaths) {
        if (isMatcherObject(ignored) && ignored.path === matcher) {
          this._ignoredPaths.delete(ignored);
        }
      }
    }
  }
  add(paths_, _origAdd, _internal) {
    const { cwd } = this.options;
    this.closed = false;
    this._closePromise = undefined;
    let paths = unifyPaths(paths_);
    if (cwd) {
      paths = paths.map((path) => {
        const absPath = getAbsolutePath(path, cwd);
        return absPath;
      });
    }
    paths.forEach((path) => {
      this._removeIgnoredPath(path);
    });
    this._userIgnored = undefined;
    if (!this._readyCount)
      this._readyCount = 0;
    this._readyCount += paths.length;
    Promise.all(paths.map(async (path) => {
      const res = await this._nodeFsHandler._addToNodeFs(path, !_internal, undefined, 0, _origAdd);
      if (res)
        this._emitReady();
      return res;
    })).then((results) => {
      if (this.closed)
        return;
      results.forEach((item) => {
        if (item)
          this.add(sysPath2.dirname(item), sysPath2.basename(_origAdd || item));
      });
    });
    return this;
  }
  unwatch(paths_) {
    if (this.closed)
      return this;
    const paths = unifyPaths(paths_);
    const { cwd } = this.options;
    paths.forEach((path) => {
      if (!sysPath2.isAbsolute(path) && !this._closers.has(path)) {
        if (cwd)
          path = sysPath2.join(cwd, path);
        path = sysPath2.resolve(path);
      }
      this._closePath(path);
      this._addIgnoredPath(path);
      if (this._watched.has(path)) {
        this._addIgnoredPath({
          path,
          recursive: true
        });
      }
      this._userIgnored = undefined;
    });
    return this;
  }
  close() {
    if (this._closePromise) {
      return this._closePromise;
    }
    this.closed = true;
    this.removeAllListeners();
    const closers = [];
    this._closers.forEach((closerList) => closerList.forEach((closer) => {
      const promise = closer();
      if (promise instanceof Promise)
        closers.push(promise);
    }));
    this._streams.forEach((stream) => stream.destroy());
    this._userIgnored = undefined;
    this._readyCount = 0;
    this._readyEmitted = false;
    this._watched.forEach((dirent) => dirent.dispose());
    this._closers.clear();
    this._watched.clear();
    this._streams.clear();
    this._symlinkPaths.clear();
    this._throttled.clear();
    this._closePromise = closers.length ? Promise.all(closers).then(() => {
      return;
    }) : Promise.resolve();
    return this._closePromise;
  }
  getWatched() {
    const watchList = {};
    this._watched.forEach((entry, dir) => {
      const key = this.options.cwd ? sysPath2.relative(this.options.cwd, dir) : dir;
      const index = key || ONE_DOT;
      watchList[index] = entry.getChildren().sort();
    });
    return watchList;
  }
  emitWithAll(event, args) {
    this.emit(event, ...args);
    if (event !== EVENTS.ERROR)
      this.emit(EVENTS.ALL, event, ...args);
  }
  async _emit(event, path, stats) {
    if (this.closed)
      return;
    const opts = this.options;
    if (isWindows)
      path = sysPath2.normalize(path);
    if (opts.cwd)
      path = sysPath2.relative(opts.cwd, path);
    const args = [path];
    if (stats != null)
      args.push(stats);
    const awf = opts.awaitWriteFinish;
    let pw;
    if (awf && (pw = this._pendingWrites.get(path))) {
      pw.lastChange = new Date;
      return this;
    }
    if (opts.atomic) {
      if (event === EVENTS.UNLINK) {
        this._pendingUnlinks.set(path, [event, ...args]);
        setTimeout(() => {
          this._pendingUnlinks.forEach((entry, path2) => {
            this.emit(...entry);
            this.emit(EVENTS.ALL, ...entry);
            this._pendingUnlinks.delete(path2);
          });
        }, typeof opts.atomic === "number" ? opts.atomic : 100);
        return this;
      }
      if (event === EVENTS.ADD && this._pendingUnlinks.has(path)) {
        event = EVENTS.CHANGE;
        this._pendingUnlinks.delete(path);
      }
    }
    if (awf && (event === EVENTS.ADD || event === EVENTS.CHANGE) && this._readyEmitted) {
      const awfEmit = (err, stats2) => {
        if (err) {
          event = EVENTS.ERROR;
          args[0] = err;
          this.emitWithAll(event, args);
        } else if (stats2) {
          if (args.length > 1) {
            args[1] = stats2;
          } else {
            args.push(stats2);
          }
          this.emitWithAll(event, args);
        }
      };
      this._awaitWriteFinish(path, awf.stabilityThreshold, event, awfEmit);
      return this;
    }
    if (event === EVENTS.CHANGE) {
      const isThrottled = !this._throttle(EVENTS.CHANGE, path, 50);
      if (isThrottled)
        return this;
    }
    if (opts.alwaysStat && stats === undefined && (event === EVENTS.ADD || event === EVENTS.ADD_DIR || event === EVENTS.CHANGE)) {
      const fullPath = opts.cwd ? sysPath2.join(opts.cwd, path) : path;
      let stats2;
      try {
        stats2 = await stat3(fullPath);
      } catch (err) {}
      if (!stats2 || this.closed)
        return;
      args.push(stats2);
    }
    this.emitWithAll(event, args);
    return this;
  }
  _handleError(error) {
    const code = error && error.code;
    if (error && code !== "ENOENT" && code !== "ENOTDIR" && (!this.options.ignorePermissionErrors || code !== "EPERM" && code !== "EACCES")) {
      this.emit(EVENTS.ERROR, error);
    }
    return error || this.closed;
  }
  _throttle(actionType, path, timeout) {
    if (!this._throttled.has(actionType)) {
      this._throttled.set(actionType, new Map);
    }
    const action = this._throttled.get(actionType);
    if (!action)
      throw new Error("invalid throttle");
    const actionPath = action.get(path);
    if (actionPath) {
      actionPath.count++;
      return false;
    }
    let timeoutObject;
    const clear = () => {
      const item = action.get(path);
      const count = item ? item.count : 0;
      action.delete(path);
      clearTimeout(timeoutObject);
      if (item)
        clearTimeout(item.timeoutObject);
      return count;
    };
    timeoutObject = setTimeout(clear, timeout);
    const thr = { timeoutObject, clear, count: 0 };
    action.set(path, thr);
    return thr;
  }
  _incrReadyCount() {
    return this._readyCount++;
  }
  _awaitWriteFinish(path, threshold, event, awfEmit) {
    const awf = this.options.awaitWriteFinish;
    if (typeof awf !== "object")
      return;
    const pollInterval = awf.pollInterval;
    let timeoutHandler;
    let fullPath = path;
    if (this.options.cwd && !sysPath2.isAbsolute(path)) {
      fullPath = sysPath2.join(this.options.cwd, path);
    }
    const now = new Date;
    const writes = this._pendingWrites;
    function awaitWriteFinishFn(prevStat) {
      statcb(fullPath, (err, curStat) => {
        if (err || !writes.has(path)) {
          if (err && err.code !== "ENOENT")
            awfEmit(err);
          return;
        }
        const now2 = Number(new Date);
        if (prevStat && curStat.size !== prevStat.size) {
          writes.get(path).lastChange = now2;
        }
        const pw = writes.get(path);
        const df = now2 - pw.lastChange;
        if (df >= threshold) {
          writes.delete(path);
          awfEmit(undefined, curStat);
        } else {
          timeoutHandler = setTimeout(awaitWriteFinishFn, pollInterval, curStat);
        }
      });
    }
    if (!writes.has(path)) {
      writes.set(path, {
        lastChange: now,
        cancelWait: () => {
          writes.delete(path);
          clearTimeout(timeoutHandler);
          return event;
        }
      });
      timeoutHandler = setTimeout(awaitWriteFinishFn, pollInterval);
    }
  }
  _isIgnored(path, stats) {
    if (this.options.atomic && DOT_RE.test(path))
      return true;
    if (!this._userIgnored) {
      const { cwd } = this.options;
      const ign = this.options.ignored;
      const ignored = (ign || []).map(normalizeIgnored(cwd));
      const ignoredPaths = [...this._ignoredPaths];
      const list = [...ignoredPaths.map(normalizeIgnored(cwd)), ...ignored];
      this._userIgnored = anymatch(list, undefined);
    }
    return this._userIgnored(path, stats);
  }
  _isntIgnored(path, stat4) {
    return !this._isIgnored(path, stat4);
  }
  _getWatchHelpers(path) {
    return new WatchHelper(path, this.options.followSymlinks, this);
  }
  _getWatchedDir(directory) {
    const dir = sysPath2.resolve(directory);
    if (!this._watched.has(dir))
      this._watched.set(dir, new DirEntry(dir, this._boundRemove));
    return this._watched.get(dir);
  }
  _hasReadPermissions(stats) {
    if (this.options.ignorePermissionErrors)
      return true;
    return Boolean(Number(stats.mode) & 256);
  }
  _remove(directory, item, isDirectory) {
    const path = sysPath2.join(directory, item);
    const fullPath = sysPath2.resolve(path);
    isDirectory = isDirectory != null ? isDirectory : this._watched.has(path) || this._watched.has(fullPath);
    if (!this._throttle("remove", path, 100))
      return;
    if (!isDirectory && this._watched.size === 1) {
      this.add(directory, item, true);
    }
    const wp = this._getWatchedDir(path);
    const nestedDirectoryChildren = wp.getChildren();
    nestedDirectoryChildren.forEach((nested) => this._remove(path, nested));
    const parent = this._getWatchedDir(directory);
    const wasTracked = parent.has(item);
    parent.remove(item);
    if (this._symlinkPaths.has(fullPath)) {
      this._symlinkPaths.delete(fullPath);
    }
    let relPath = path;
    if (this.options.cwd)
      relPath = sysPath2.relative(this.options.cwd, path);
    if (this.options.awaitWriteFinish && this._pendingWrites.has(relPath)) {
      const event = this._pendingWrites.get(relPath).cancelWait();
      if (event === EVENTS.ADD)
        return;
    }
    this._watched.delete(path);
    this._watched.delete(fullPath);
    const eventName = isDirectory ? EVENTS.UNLINK_DIR : EVENTS.UNLINK;
    if (wasTracked && !this._isIgnored(path))
      this._emit(eventName, path);
    this._closePath(path);
  }
  _closePath(path) {
    this._closeFile(path);
    const dir = sysPath2.dirname(path);
    this._getWatchedDir(dir).remove(sysPath2.basename(path));
  }
  _closeFile(path) {
    const closers = this._closers.get(path);
    if (!closers)
      return;
    closers.forEach((closer) => closer());
    this._closers.delete(path);
  }
  _addPathCloser(path, closer) {
    if (!closer)
      return;
    let list = this._closers.get(path);
    if (!list) {
      list = [];
      this._closers.set(path, list);
    }
    list.push(closer);
  }
  _readdirp(root, opts) {
    if (this.closed)
      return;
    const options = { type: EVENTS.ALL, alwaysStat: true, lstat: true, ...opts, depth: 0 };
    let stream = readdirp(root, options);
    this._streams.add(stream);
    stream.once(STR_CLOSE, () => {
      stream = undefined;
    });
    stream.once(STR_END, () => {
      if (stream) {
        this._streams.delete(stream);
        stream = undefined;
      }
    });
    return stream;
  }
}
function watch(paths, options = {}) {
  const watcher = new FSWatcher(options);
  watcher.add(paths);
  return watcher;
}

// src/watcher.ts
import { join as join7 } from "path";
var log6 = createModuleLog("watcher");

class ConfigWatcher {
  watcher = null;
  listeners = [];
  reloadRequired = false;
  deferred = false;
  start(workspacePath) {
    const configDir = join7(workspacePath, ".opencode");
    this.watcher = watch(configDir, {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 }
    });
    this.watcher.on("change", (path) => {
      if (path.endsWith("openwork.json") || path.endsWith(".md")) {
        log6.info(`Config change detected: ${path}`);
        this.reloadRequired = true;
        this.notify(`Config file changed: ${path}`);
      }
    });
    log6.info("Config watcher started");
  }
  onReload(listener) {
    this.listeners.push(listener);
  }
  isReloadRequired() {
    return this.reloadRequired;
  }
  setDeferred(v) {
    this.deferred = v;
  }
  isDeferred() {
    return this.deferred;
  }
  resetReload() {
    this.reloadRequired = false;
    this.deferred = false;
  }
  stop() {
    this.watcher?.close();
  }
  notify(reason) {
    for (const fn of this.listeners)
      fn(reason);
  }
}

// src/engine/permissions.ts
var log7 = createModuleLog("permissions");

class PermissionQueue {
  requests = new Map;
  timeouts = new Map;
  sessionScopes = new Map;
  alwaysScopes = new Map;
  onNewRequest = null;
  onStatusChange = null;
  onNewRequestCallback(fn) {
    this.onNewRequest = fn;
  }
  onStatusChangeCallback(fn) {
    this.onStatusChange = fn;
  }
  create(sessionId, workspaceId, action, target, reason) {
    const id = crypto.randomUUID();
    const now = new Date;
    const expiresAt = new Date(now.getTime() + PERMISSION_TIMEOUT_MS);
    const req = {
      id,
      sessionId,
      workspaceId,
      action,
      target,
      reason,
      status: "pending",
      scope: "once",
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString()
    };
    this.requests.set(id, req);
    this.onNewRequest?.(req);
    const timeout = setTimeout(() => {
      const r = this.requests.get(id);
      if (r && r.status === "pending") {
        r.status = "timeout";
        r.resolvedAt = new Date().toISOString();
        r.resolvedBy = "system";
        this.onStatusChange?.(r);
        log7.warn(`Permission ${id} auto-denied (timeout): ${action} ${target}`);
      }
      this.timeouts.delete(id);
    }, PERMISSION_TIMEOUT_MS);
    this.timeouts.set(id, timeout);
    return req;
  }
  get(id) {
    return this.requests.get(id);
  }
  getPendingForSession(sessionId) {
    return Array.from(this.requests.values()).filter((r) => r.sessionId === sessionId && r.status === "pending");
  }
  resolve(id, decision, scope, actor) {
    const req = this.requests.get(id);
    if (!req || req.status !== "pending")
      return null;
    req.status = decision;
    req.scope = scope;
    req.resolvedAt = new Date().toISOString();
    req.resolvedBy = actor;
    const t = this.timeouts.get(id);
    if (t) {
      clearTimeout(t);
      this.timeouts.delete(id);
    }
    if (decision === "approved") {
      if (scope === "session") {
        let sm = this.sessionScopes.get(req.sessionId);
        if (!sm) {
          sm = new Map;
          this.sessionScopes.set(req.sessionId, sm);
        }
        sm.set(`${req.action}:${req.target}`, scope);
      } else if (scope === "always") {
        this.alwaysScopes.set(`${req.action}:${req.target}`, scope);
      }
    }
    this.onStatusChange?.(req);
    log7.info(`Permission ${id} ${decision} by ${actor} (${scope})`);
    return req;
  }
  checkAutoApproval(sessionId, action, target) {
    const key = `${action}:${target}`;
    if (this.alwaysScopes.has(key))
      return true;
    const sm = this.sessionScopes.get(sessionId);
    if (sm && sm.has(key))
      return true;
    return false;
  }
  cleanupSession(sessionId) {
    this.sessionScopes.delete(sessionId);
  }
  clear() {
    for (const t of this.timeouts.values())
      clearTimeout(t);
    this.timeouts.clear();
    this.requests.clear();
    this.sessionScopes.clear();
  }
}

// src/engine/opencode.ts
import { existsSync as existsSync3, readFileSync as readFileSync3 } from "fs";
import { join as join8 } from "path";
var log8 = createModuleLog("engine");

class OpenCodeEngine {
  permissions;
  activeSessionIds = [];
  sessionMap = new Map;
  publishFn = null;
  opencodeServer = null;
  opencodeClient = null;
  opencodeClientConfig = null;
  eventStreamAborted = false;
  mockMode = false;
  constructor(permissions) {
    this.permissions = permissions;
  }
  setEventPublisher(fn) {
    this.publishFn = fn;
  }
  getActiveSessionIds() {
    return this.activeSessionIds;
  }
  getServerUrl() {
    return this.opencodeServer?.url ?? null;
  }
  async init(workspacePath) {
    if (!workspacePath) {
      throw new Error("workspacePath is required to initialize OpenCode engine");
    }
    const { createOpencodeServer: createOpencodeServer2, createOpencodeClient: createOpencodeClient2 } = await Promise.resolve().then(() => (init_dist(), exports_dist));
    const sdkConfig = this.buildSdkConfig(workspacePath);
    if (sdkConfig) {
      log8.info(`Using workspace providers: ${Object.keys(sdkConfig.provider || {}).join(", ")}`);
    }
    try {
      const server2 = await createOpencodeServer2({ port: 0, config: sdkConfig });
      this.opencodeServer = server2;
      this.opencodeClientConfig = { baseUrl: server2.url, directory: workspacePath };
      this.opencodeClient = createOpencodeClient2(this.opencodeClientConfig);
      this.startEventStream(workspacePath);
      log8.info(`OpenCode engine initialized at ${server2.url} with providers from config`);
    } catch (err) {
      this.mockMode = true;
      log8.warn("OpenCode SDK init failed \u2014 falling back to mock engine", err);
    }
  }
  buildSdkConfig(workspacePath) {
    const configFile = join8(workspacePath, ".opencode", WORKSPACE_CONFIG_FILE);
    if (!existsSync3(configFile))
      return;
    try {
      const raw = readFileSync3(configFile, "utf-8");
      const wsConfig = JSON.parse(raw);
      const providers = wsConfig.providers || [];
      const enabled = providers.filter((p) => p.enabled !== false);
      if (enabled.length === 0)
        return;
      const providerConfig = {};
      let defaultModel;
      for (const p of enabled) {
        const key = p.provider;
        const entry = {};
        if (p.baseUrl)
          entry.api = p.baseUrl;
        if (p.apiKey) {
          entry.options = { apiKey: p.apiKey };
        }
        if (p.model) {
          entry.models = { [p.model]: { id: p.model } };
        }
        providerConfig[key] = entry;
        if (!defaultModel && p.model) {
          defaultModel = `${p.provider}/${p.model}`;
        }
      }
      const config = { provider: providerConfig };
      if (defaultModel)
        config.model = defaultModel;
      return config;
    } catch (err) {
      log8.error("Failed to parse workspace config for providers", err);
      return;
    }
  }
  async startEventStream(workspacePath) {
    if (!this.opencodeClient)
      return;
    const subscribe = async () => {
      try {
        const result = await this.opencodeClient.global.event({});
        for await (const raw of result.stream) {
          if (this.eventStreamAborted)
            break;
          this.processOpenCodeEvent(raw);
        }
      } catch (err) {
        if (!this.eventStreamAborted) {
          log8.error("OpenCode event stream ended unexpectedly", err);
        }
      }
    };
    subscribe();
  }
  processOpenCodeEvent(event) {
    const payload = event.payload || event;
    const props = payload.properties || {};
    const sessionId = props.sessionID;
    let ourSessionId;
    for (const [ourId, info] of this.sessionMap) {
      if (info.opencodeId === sessionId) {
        ourSessionId = ourId;
        break;
      }
    }
    switch (payload.type) {
      case "message.part.updated": {
        const part = props.part;
        if (!part)
          break;
        const mapped = this.mapPartToSSE(part, props.delta);
        if (mapped && ourSessionId) {
          const info = this.sessionMap.get(ourSessionId);
          if (info?.callback)
            info.callback(mapped);
          if (this.publishFn && info)
            this.publishFn(info.workspaceId, mapped);
        }
        break;
      }
      case "permission.updated": {
        if (!ourSessionId)
          break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info)
          break;
        const permReq = this.permissions.create(ourSessionId, info.workspaceId, props.title || props.type || "tool_call", props.pattern || props.metadata?.target || "", props.title || "OpenCode requested permission");
        const event2 = {
          type: "permission",
          workspaceId: info.workspaceId,
          request: permReq
        };
        if (info.callback)
          info.callback(event2);
        if (this.publishFn)
          this.publishFn(info.workspaceId, event2);
        break;
      }
      case "session.status": {
        if (!ourSessionId)
          break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info)
          break;
        const sse = { type: "session_status", sessionId: ourSessionId, status: "active" };
        if (info.callback)
          info.callback(sse);
        if (this.publishFn)
          this.publishFn(info.workspaceId, sse);
        break;
      }
      case "session.updated": {
        const sInfo = props.info;
        if (!sInfo || !ourSessionId)
          break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info)
          break;
        if (sInfo.title) {
          const sse = {
            type: "result",
            content: sInfo.summary ? `Session completed: +${sInfo.summary.additions}/-${sInfo.summary.deletions} across ${sInfo.summary.files} files` : `Session updated: ${sInfo.title}`
          };
          if (info.callback)
            info.callback(sse);
          if (this.publishFn)
            this.publishFn(info.workspaceId, sse);
        }
        break;
      }
      case "message.updated": {
        const msgInfo = props.info;
        if (msgInfo?.error && ourSessionId) {
          const info = this.sessionMap.get(ourSessionId);
          if (info) {
            const err = msgInfo.error;
            const errorMsg = err?.data?.message || err?.message || "Unknown error";
            const sse = { type: "error", content: errorMsg };
            if (info.callback)
              info.callback(sse);
            if (this.publishFn)
              this.publishFn(info.workspaceId, sse);
            log8.error("OpenCode message error", errorMsg);
          }
        }
        break;
      }
      case "session.idle": {
        if (!ourSessionId)
          break;
        const info = this.sessionMap.get(ourSessionId);
        if (!info)
          break;
        const sse = { type: "session_status", sessionId: ourSessionId, status: "completed" };
        if (info.callback)
          info.callback(sse);
        if (this.publishFn)
          this.publishFn(info.workspaceId, sse);
        break;
      }
      case "session.error": {
        const err = props.error;
        const errorMsg = err?.data?.message || err?.message || props.message || payload.message || "Unknown error";
        if (ourSessionId) {
          const info = this.sessionMap.get(ourSessionId);
          const sse = { type: "error", content: errorMsg };
          if (info?.callback)
            info.callback(sse);
          if (info && this.publishFn)
            this.publishFn(info.workspaceId, sse);
        }
        log8.error("OpenCode engine error", errorMsg);
        break;
      }
      default: {
        if (payload.type && typeof payload.type === "string" && !payload.type.startsWith("message") && payload.type !== "ping") {
          log8.debug("Unhandled OpenCode event type", payload.type);
        }
        break;
      }
    }
  }
  mapPartToSSE(part, delta) {
    switch (part.type) {
      case "text":
        return { type: delta ? "thought" : "result", content: delta || part.text };
      case "tool": {
        const state = part.state || {};
        const ev = {
          type: "tool_call",
          tool: part.tool,
          args: state.input || {}
        };
        if (state.status === "completed" && state.output) {
          ev.result = state.output;
        }
        return ev;
      }
      case "step-start":
        return { type: "step", label: part.snapshot || "Processing", status: "start" };
      case "step-finish":
        return { type: "step", label: part.reason || "Processing", status: "complete" };
      case "reasoning":
        return { type: "thought", content: delta || part.text };
      default:
        return null;
    }
  }
  async startSession(sessionId, workspaceId) {
    this.activeSessionIds.push(sessionId);
    if (this.mockMode || !this.opencodeClient || !this.opencodeClientConfig) {
      this.sessionMap.set(sessionId, {
        opencodeId: `mock-${sessionId}`,
        workspaceId,
        callback: null
      });
      log8.info(`Mock session started: ${sessionId}`);
      return [{ type: "session_status", sessionId, status: "active" }];
    }
    try {
      const res = await this.opencodeClient.session.create({
        query: { directory: this.opencodeClientConfig.directory }
      });
      const ocSessionId = res.data?.id || res.id;
      this.sessionMap.set(sessionId, {
        opencodeId: ocSessionId,
        workspaceId,
        callback: null
      });
      log8.info(`OpenCode session created: ${ocSessionId} for our session ${sessionId}`);
    } catch (err) {
      log8.error("Failed to create OpenCode session", err);
      throw err;
    }
    return [{ type: "session_status", sessionId, status: "active" }];
  }
  async processPrompt(prompt, onEvent) {
    const sessionId = this.activeSessionIds[this.activeSessionIds.length - 1];
    if (!sessionId)
      return;
    const info = this.sessionMap.get(sessionId);
    if (!info) {
      log8.error(`No active session found for prompt`);
      return;
    }
    if (this.mockMode || !this.opencodeClient || !this.opencodeClientConfig) {
      log8.info(`Mock engine processing prompt: "${prompt.substring(0, 80)}..."`);
      info.callback = onEvent;
      await this.mockProcessPrompt(prompt, sessionId, info.workspaceId, onEvent);
      return;
    }
    info.callback = onEvent;
    try {
      await this.opencodeClient.session.promptAsync({
        path: { id: info.opencodeId },
        body: { parts: [{ type: "text", text: prompt }] },
        query: { directory: this.opencodeClientConfig.directory }
      });
      log8.info(`Prompt sent to OpenCode session ${info.opencodeId}`);
    } catch (err) {
      log8.error("OpenCode prompt failed", err);
      throw err;
    }
  }
  async mockProcessPrompt(prompt, sessionId, workspaceId, onEvent) {
    const emit = (event) => {
      onEvent(event);
      if (this.publishFn)
        this.publishFn(workspaceId, event);
    };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    emit({ type: "session_status", sessionId, status: "active" });
    await sleep(200);
    emit({ type: "step", label: "Analyzing request", status: "start" });
    await sleep(400);
    emit({ type: "thought", content: `Processing your request: "${prompt.substring(0, 120)}"` });
    await sleep(300);
    emit({ type: "step", label: "Analysis complete", status: "complete" });
    await sleep(200);
    emit({ type: "result", content: `Mock response: received "${prompt}"` });
    await sleep(100);
    emit({ type: "session_status", sessionId, status: "completed" });
    log8.info(`Mock prompt completed for session ${sessionId}`);
  }
  async endSession(sessionId) {
    if (sessionId) {
      this.activeSessionIds = this.activeSessionIds.filter((id) => id !== sessionId);
      this.sessionMap.delete(sessionId);
    }
  }
  async dispose() {
    this.eventStreamAborted = true;
    this.activeSessionIds = [];
    this.sessionMap.clear();
    if (this.opencodeServer) {
      try {
        this.opencodeServer.close();
      } catch {}
      this.opencodeServer = null;
    }
    this.opencodeClient = null;
    log8.info("Engine disposed");
  }
}

// src/routes/events.ts
var log9 = createModuleLog("routes:events");
var clientsByWorkspace = new Map;
function createSSESubscription(workspaceId) {
  const clients = clientsByWorkspace.get(workspaceId) || [];
  return new ReadableStream({
    start(controller) {
      const client3 = { id: crypto.randomUUID(), workspaceId, controller };
      clients.push(client3);
      clientsByWorkspace.set(workspaceId, clients);
      controller.enqueue(`data: ${JSON.stringify({ type: "connected", workspaceId })}

`);
      log9.info(`SSE client connected to workspace ${workspaceId}`);
    },
    cancel() {
      const idx = clients.findIndex((c) => c.workspaceId === workspaceId);
      if (idx >= 0)
        clients.splice(idx, 1);
      if (clients.length === 0)
        clientsByWorkspace.delete(workspaceId);
      log9.info(`SSE client disconnected from workspace ${workspaceId}`);
    }
  });
}
function publishToWorkspace(workspaceId, event) {
  const clients = clientsByWorkspace.get(workspaceId);
  if (!clients)
    return;
  const data = `data: ${JSON.stringify(event)}

`;
  for (const client3 of clients) {
    try {
      client3.controller.enqueue(data);
    } catch {}
  }
}
function publishToAll(event) {
  for (const [wsId] of clientsByWorkspace) {
    publishToWorkspace(wsId, event);
  }
}
var eventsHandler = (_req, params) => {
  const stream = createSSESubscription(params.id);
  return sseResponse(stream);
};

// src/routes/health.ts
var startTime = Date.now();
var healthHandler = () => {
  return ok({
    status: "ok",
    uptime: Math.floor((Date.now() - startTime) / 1000),
    version: "0.1.0"
  });
};

// src/routes/workspace.ts
import { readFileSync as readFileSync4, writeFileSync as writeFileSync2, existsSync as existsSync4, mkdirSync as mkdirSync3 } from "fs";
import { join as join9 } from "path";
var log10 = createModuleLog("routes:workspace");
var workspaces = new Map;
function idFromPath(wsPath) {
  let hash = 0;
  for (let i = 0;i < wsPath.length; i++) {
    const ch = wsPath.charCodeAt(i);
    hash = (hash << 5) - hash + ch;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).slice(0, 8);
}
function hasWorkspace(id) {
  return workspaces.has(id);
}
function getWorkspacePath(id) {
  return workspaces.get(id)?.path;
}
function loadExistingWorkspace(wsPath) {
  const configFile = join9(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync4(configFile))
    return null;
  try {
    const raw = readFileSync4(configFile, "utf-8");
    const config = JSON.parse(raw);
    const id = idFromPath(wsPath);
    workspaces.set(id, {
      path: wsPath,
      approvalMode: config.approval || "manual",
      createdAt: new Date().toISOString()
    });
    log10.info(`Loaded existing workspace: ${id} at ${wsPath}`);
    return id;
  } catch (e) {
    log10.warn(`Failed to load existing workspace at ${wsPath}`, e);
    return null;
  }
}
var listWorkspaces = () => {
  return ok(Array.from(workspaces.entries()).map(([id, w]) => ({ id, ...w })));
};
var createWorkspace = async (_req, _params, body) => {
  const b = body;
  if (!b?.path) {
    return new Response(JSON.stringify({ error: "path is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
  const wsPath = b.path;
  const configDir = join9(wsPath, ".opencode");
  const configFile = join9(configDir, WORKSPACE_CONFIG_FILE);
  if (!existsSync4(configDir))
    mkdirSync3(configDir, { recursive: true });
  if (existsSync4(configFile)) {
    const existingId = idFromPath(wsPath);
    if (workspaces.has(existingId)) {
      return ok({ id: existingId, path: wsPath, config: JSON.parse(readFileSync4(configFile, "utf-8")) });
    }
    const raw = readFileSync4(configFile, "utf-8");
    const config2 = JSON.parse(raw);
    workspaces.set(existingId, { path: wsPath, approvalMode: config2.approval || "manual", createdAt: new Date().toISOString() });
    return ok({ id: existingId, path: wsPath, config: config2 });
  }
  const id = idFromPath(wsPath);
  const config = {
    version: 1,
    approval: b.approval || "manual",
    skills: [],
    plugins: [],
    mcpConnectors: [],
    commands: []
  };
  writeFileSync2(configFile, JSON.stringify(config, null, 2));
  workspaces.set(id, { path: wsPath, approvalMode: config.approval, createdAt: new Date().toISOString() });
  log10.info(`Workspace created: ${id} at ${wsPath}`);
  return created({ id, path: wsPath, config });
};
var getWorkspaceStatus = (_req, params) => {
  const ws = workspaces.get(params.id);
  if (!ws)
    throw new NotFoundError("Workspace", params.id);
  const configFile = join9(ws.path, ".opencode", WORKSPACE_CONFIG_FILE);
  let config = {};
  if (existsSync4(configFile)) {
    try {
      config = JSON.parse(readFileSync4(configFile, "utf-8"));
    } catch {}
  }
  return ok({ id: params.id, path: ws.path, status: "active", config });
};

// src/routes/session.ts
var log11 = createModuleLog("routes:session");
var store;
var validateWorkspace = () => true;
var startEngine = async () => {};
function initSessionRoutes(s, wsValidator, engineStarter) {
  store = s;
  if (wsValidator)
    validateWorkspace = wsValidator;
  if (engineStarter)
    startEngine = engineStarter;
}
var listSessions = (_req, params) => {
  if (!validateWorkspace(params.id))
    throw new NotFoundError("Workspace", params.id);
  return ok(store.list(params.id));
};
var createSession = async (_req, params) => {
  if (!validateWorkspace(params.id))
    throw new NotFoundError("Workspace", params.id);
  const session = store.create(params.id);
  await startEngine(session.id, params.id);
  log11.info(`Session created: ${session.id} in workspace ${params.id}`);
  return created(session);
};
var getSession = (_req, params) => {
  const session = store.get(params.sid);
  if (!session)
    throw new NotFoundError("Session", params.sid);
  return ok(session);
};

// src/routes/skills.ts
import { writeFileSync as writeFileSync3, readdirSync, existsSync as existsSync5, mkdirSync as mkdirSync4, unlinkSync } from "fs";
import { join as join10 } from "path";
var log12 = createModuleLog("routes:skills");
function getSkillsDir(workspacePath) {
  const dir = join10(workspacePath, SKILLS_DIR);
  if (!existsSync5(dir))
    mkdirSync4(dir, { recursive: true });
  return dir;
}
function createSkillsHandler(getWorkspacePath2) {
  const listSkills = (_req, params) => {
    const wsPath = getWorkspacePath2(params.id);
    if (!wsPath)
      throw new NotFoundError("Workspace", params.id);
    const dir = getSkillsDir(wsPath);
    const files = existsSync5(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")) : [];
    const skills = files.map((f) => ({
      name: f.replace(/\.md$/, ""),
      path: join10(dir, f),
      enabled: true
    }));
    return ok(skills);
  };
  const writeSkill = async (_req, params, body) => {
    const wsPath = getWorkspacePath2(params.id);
    if (!wsPath)
      throw new NotFoundError("Workspace", params.id);
    const b = body;
    if (!b?.content) {
      return new Response(JSON.stringify({ error: "content is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }
    const dir = getSkillsDir(wsPath);
    const filePath = join10(dir, `${params.name}.md`);
    writeFileSync3(filePath, b.content);
    log12.info(`Skill written: ${params.name}`);
    return ok({ name: params.name, path: filePath });
  };
  const deleteSkill = (_req, params) => {
    const wsPath = getWorkspacePath2(params.id);
    if (!wsPath)
      throw new NotFoundError("Workspace", params.id);
    const dir = getSkillsDir(wsPath);
    const filePath = join10(dir, `${params.name}.md`);
    if (!existsSync5(filePath))
      throw new NotFoundError("Skill", params.name);
    unlinkSync(filePath);
    log12.info(`Skill deleted: ${params.name}`);
    return ok({ deleted: params.name });
  };
  return { listSkills, writeSkill, deleteSkill };
}

// src/routes/plugins.ts
import { readFileSync as readFileSync6, writeFileSync as writeFileSync4, existsSync as existsSync6 } from "fs";
import { join as join11 } from "path";
var log13 = createModuleLog("routes:plugins");
var getWsPath = () => {
  return;
};
function initPluginRoutes(gwp) {
  getWsPath = gwp;
}
function readConfig(wsId) {
  const wsPath = getWsPath(wsId);
  if (!wsPath)
    return null;
  const configFile = join11(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync6(configFile))
    return null;
  try {
    const config = JSON.parse(readFileSync6(configFile, "utf-8"));
    return { plugins: config.plugins || [] };
  } catch {
    return null;
  }
}
function writeConfig(wsId, plugins) {
  const wsPath = getWsPath(wsId);
  if (!wsPath)
    return false;
  const configFile = join11(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  try {
    const raw = existsSync6(configFile) ? readFileSync6(configFile, "utf-8") : "{}";
    const config = JSON.parse(raw);
    config.plugins = plugins;
    writeFileSync4(configFile, JSON.stringify(config, null, 2));
    log13.info(`Plugins updated for workspace ${wsId}`);
    return true;
  } catch {
    return false;
  }
}
var listPlugins = (_req, params) => {
  const data = readConfig(params.id);
  if (!data)
    throw new NotFoundError("Workspace", params.id);
  return ok(data.plugins);
};
var updatePlugins = async (_req, params, body) => {
  const plugins = body;
  if (!Array.isArray(plugins)) {
    return jsonResponse(400, { error: "Expected an array of plugins" });
  }
  if (!writeConfig(params.id, plugins)) {
    throw new NotFoundError("Workspace", params.id);
  }
  return ok(plugins);
};

// src/routes/mcp.ts
import { readFileSync as readFileSync7, writeFileSync as writeFileSync5, existsSync as existsSync7 } from "fs";
import { join as join12 } from "path";
var log14 = createModuleLog("routes:mcp");
var getWsPath2 = () => {
  return;
};
function initMCPRoutes(gwp) {
  getWsPath2 = gwp;
}
function readConfig2(wsId) {
  const wsPath = getWsPath2(wsId);
  if (!wsPath)
    return null;
  const configFile = join12(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync7(configFile))
    return null;
  try {
    const config = JSON.parse(readFileSync7(configFile, "utf-8"));
    return { mcpConnectors: config.mcpConnectors || [] };
  } catch {
    return null;
  }
}
function writeConfig2(wsId, mcpConnectors) {
  const wsPath = getWsPath2(wsId);
  if (!wsPath)
    return false;
  const configFile = join12(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  try {
    const raw = existsSync7(configFile) ? readFileSync7(configFile, "utf-8") : "{}";
    const config = JSON.parse(raw);
    config.mcpConnectors = mcpConnectors;
    writeFileSync5(configFile, JSON.stringify(config, null, 2));
    log14.info(`MCP connectors updated for workspace ${wsId}`);
    return true;
  } catch {
    return false;
  }
}
var listMCP = (_req, params) => {
  const data = readConfig2(params.id);
  if (!data)
    throw new NotFoundError("Workspace", params.id);
  return ok(data.mcpConnectors);
};
var updateMCP = async (_req, params, body) => {
  const connectors = body;
  if (!Array.isArray(connectors)) {
    return jsonResponse(400, { error: "Expected an array of MCP connectors" });
  }
  if (!writeConfig2(params.id, connectors)) {
    throw new NotFoundError("Workspace", params.id);
  }
  return ok(connectors);
};

// src/routes/commands.ts
var log15 = createModuleLog("routes:commands");
var engine;
var eventBus;
var sessionMap = new Map;
function initCommandsRoutes(e, eb) {
  engine = e;
  eventBus = eb;
}
var sendCommand = async (_req, params, body) => {
  const b = body;
  if (!b?.prompt) {
    return new Response(JSON.stringify({ error: "prompt is required" }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
  const sessionId = b.sessionId || "new";
  const wsId = params.id;
  if (sessionId !== "new") {
    sessionMap.set(sessionId, wsId);
  }
  log15.info(`Command received in workspace ${wsId}, session ${sessionId}`);
  engine.processPrompt(b.prompt, (event) => {
    eventBus.publish(wsId, event);
  });
  return ok({ sessionId, status: "processing" });
};

// src/routes/providers.ts
import { readFileSync as readFileSync8, writeFileSync as writeFileSync6, existsSync as existsSync8 } from "fs";
import { join as join13 } from "path";
var log16 = createModuleLog("routes:providers");
var getWsPath3 = () => {
  return;
};
function initProviderRoutes(gwp) {
  getWsPath3 = gwp;
}
function readConfig3(wsId) {
  const wsPath = getWsPath3(wsId);
  if (!wsPath)
    return null;
  const configFile = join13(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  if (!existsSync8(configFile))
    return null;
  try {
    const config = JSON.parse(readFileSync8(configFile, "utf-8"));
    return { providers: config.providers || [] };
  } catch {
    return null;
  }
}
function writeConfig3(wsId, providers) {
  const wsPath = getWsPath3(wsId);
  if (!wsPath)
    return false;
  const configFile = join13(wsPath, ".opencode", WORKSPACE_CONFIG_FILE);
  try {
    const raw = existsSync8(configFile) ? readFileSync8(configFile, "utf-8") : "{}";
    const config = JSON.parse(raw);
    config.providers = providers;
    writeFileSync6(configFile, JSON.stringify(config, null, 2));
    log16.info(`Providers updated for workspace ${wsId}`);
    return true;
  } catch {
    return false;
  }
}
var listProviders = (_req, params) => {
  const data = readConfig3(params.id);
  if (!data)
    throw new NotFoundError("Workspace", params.id);
  return ok(data.providers);
};
var updateProviders = async (_req, params, body) => {
  const providers = body;
  if (!Array.isArray(providers)) {
    return jsonResponse(400, { error: "Expected an array of providers" });
  }
  if (!writeConfig3(params.id, providers)) {
    throw new NotFoundError("Workspace", params.id);
  }
  return ok(providers);
};

// src/routes/audit.ts
var log17 = createModuleLog("routes:audit");
var auditStore;
function initAuditRoutes(s) {
  auditStore = s;
}
var getAudit = (req, _params) => {
  const url = new URL(req.url);
  const limit = parseInt(url.searchParams.get("limit") || "50", 10);
  const offset = parseInt(url.searchParams.get("offset") || "0", 10);
  return ok(auditStore.read(limit, offset));
};

// src/routes/permissions.ts
var log18 = createModuleLog("routes:permissions");
var queue;
function initPermissionRoutes(q) {
  queue = q;
}
var listPendingPermissions = (_req, params) => {
  return jsonResponse(200, queue.getPendingForSession(params.sid));
};
var resolvePermission = async (_req, params, body) => {
  const req = queue.get(params.pid);
  if (!req)
    throw new NotFoundError("Permission request", params.pid);
  const b = body;
  const decision = b?.decision === "approved" ? "approved" : "denied";
  const scope = b?.scope === "session" ? "session" : b?.scope === "always" ? "always" : "once";
  const actor = "owner";
  const result = queue.resolve(params.pid, decision, scope, actor);
  if (!result) {
    return new Response(JSON.stringify({ error: "Permission already resolved" }), { status: 409, headers: { "Content-Type": "application/json" } });
  }
  log18.info(`Permission ${params.pid} resolved: ${decision} (${scope})`);
  return ok(result);
};

// src/index.ts
var log19 = createModuleLog("server");
async function startServer(options = {}) {
  const workspacePath = options.workspacePath || process.cwd();
  const port = options.port || DEFAULT_PORT;
  if (!existsSync9(join14(workspacePath, ".opencode"))) {
    mkdirSync5(join14(workspacePath, ".opencode"), { recursive: true });
  }
  initLogging(workspacePath);
  initAuth(workspacePath);
  const sessionStore = new SessionStore(workspacePath);
  const auditStore2 = new AuditStore(workspacePath);
  const configWatcher = new ConfigWatcher;
  const permissionQueue = new PermissionQueue;
  const engine2 = new OpenCodeEngine(permissionQueue);
  engine2.setEventPublisher((wsId, event) => publishToWorkspace(wsId, event));
  initSessionRoutes(sessionStore, hasWorkspace, (sessionId, wsId) => engine2.startSession(sessionId, wsId));
  initAuditRoutes(auditStore2);
  initCommandsRoutes(engine2, { publish: (wsId, event) => publishToWorkspace(wsId, event) });
  initPermissionRoutes(permissionQueue);
  const getWorkspacePath2 = (id) => {
    return getWorkspacePath(id) || workspacePath;
  };
  initMCPRoutes(getWorkspacePath2);
  initPluginRoutes(getWorkspacePath2);
  initProviderRoutes(getWorkspacePath2);
  await engine2.init(workspacePath);
  loadExistingWorkspace(workspacePath);
  configWatcher.start(workspacePath);
  configWatcher.onReload((reason) => {
    publishToAll({ type: "reload_required", reason });
  });
  permissionQueue.onNewRequestCallback((req) => {
    publishToWorkspace(req.workspaceId, {
      type: "permission",
      workspaceId: req.workspaceId,
      request: req
    });
  });
  permissionQueue.onStatusChangeCallback((req) => {
    publishToWorkspace(req.workspaceId, {
      type: "permission",
      workspaceId: req.workspaceId,
      request: { ...req, status: req.status }
    });
    auditStore2.append({
      timestamp: new Date().toISOString(),
      actor: req.resolvedBy || "system",
      action: `permission_${req.status}`,
      target: `${req.action}:${req.target}`,
      detail: `Scope: ${req.scope}, Reason: ${req.reason}`,
      sessionId: req.sessionId,
      workspaceId: req.workspaceId
    });
  });
  const skills = createSkillsHandler(getWorkspacePath2);
  const router = new Router;
  router.get("/health", healthHandler);
  router.get("/workspace", listWorkspaces);
  router.post("/workspace", createWorkspace, "owner");
  router.get("/workspace/:id/status", getWorkspaceStatus);
  router.get("/workspace/:id/sessions", listSessions);
  router.post("/workspace/:id/sessions", createSession, "owner");
  router.get("/workspace/:id/session/:sid", getSession);
  router.get("/workspace/:id/skills", skills.listSkills);
  router.put("/workspace/:id/skills/:name", skills.writeSkill, "owner");
  router.delete("/workspace/:id/skills/:name", skills.deleteSkill, "owner");
  router.get("/workspace/:id/plugins", listPlugins);
  router.put("/workspace/:id/plugins", updatePlugins, "owner");
  router.get("/workspace/:id/mcp", listMCP);
  router.put("/workspace/:id/mcp", updateMCP, "owner");
  router.get("/workspace/:id/providers", listProviders);
  router.put("/workspace/:id/providers", updateProviders, "owner");
  router.post("/workspace/:id/commands", sendCommand, "collaborator");
  router.get("/workspace/:id/events", eventsHandler);
  router.get("/workspace/:id/audit", getAudit);
  router.get("/workspace/:id/permissions/pending/:sid", listPendingPermissions, "owner");
  router.post("/workspace/:id/permissions/:pid", resolvePermission, "owner");
  router.post("/workspace/:id/reload", async () => {
    if (configWatcher.isReloadRequired() || configWatcher.isDeferred()) {
      const activeIds = engine2.getActiveSessionIds();
      await engine2.dispose();
      configWatcher.resetReload();
      await engine2.init(workspacePath);
      log19.info(`Hot reload complete`);
      publishToAll({ type: "session_status", sessionId: "", status: "active" });
      return jsonResponse(200, { status: "reloaded", sessionsResumed: activeIds.length });
    }
    return jsonResponse(200, { status: "no_reload_needed" });
  });
  const server2 = Bun.serve({
    port,
    fetch: (req) => router.dispatch(req)
  });
  const ownerToken = getOwnerToken();
  log19.info(`Server started on http://localhost:${server2.port}`);
  log19.info(`Owner token (save this): ${ownerToken}`);
  if (process.env.OPENWORK_PRINT_TOKEN) {
    console.log(`OPENWORK_TOKEN=${ownerToken}`);
  }
  return { server: server2, sessionStore, auditStore: auditStore2, configWatcher, engine: engine2, permissionQueue, ownerToken };
}
if (import.meta.main) {
  const port = parseInt(process.env.PORT || String(DEFAULT_PORT), 10);
  const wsPath = process.env.OPENWORK_WORKSPACE || process.cwd();
  startServer({ workspacePath: wsPath, port }).catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
export {
  startServer
};
