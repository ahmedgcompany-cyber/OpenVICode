import { useParams, useNavigate } from "react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../../api.ts";

interface ProviderRef {
  name: string;
  provider: string;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  enabled: boolean;
}

interface SkillRef {
  name: string;
  path: string;
  enabled: boolean;
}

interface MCPRef {
  name: string;
  transport: "stdio" | "http";
  command?: string;
  url?: string;
  enabled: boolean;
}

const SETTINGS_TABS = [
  { id: "general", label: "General", group: "Core" },
  { id: "chat", label: "Chat", group: "Core" },
  { id: "agent-personalization", label: "Agent Personalization", group: "Core" },
  { id: "models", label: "Models", group: "Core" },
  { id: "channels", label: "Channels", group: "Connectivity" },
  { id: "integration", label: "Integration", group: "Connectivity" },
  { id: "rules", label: "Rules", group: "Control" },
  { id: "permissions", label: "Permissions", group: "Control" },
  { id: "subagent", label: "Subagent", group: "Control" },
  { id: "skills", label: "Skills", group: "Extensions" },
  { id: "mcp", label: "MCP", group: "Extensions" },
  { id: "reviewer", label: "Reviewer", group: "Extensions" },
  { id: "terminal", label: "Terminal", group: "Environment" },
  { id: "editor", label: "Editor", group: "Environment" },
  { id: "code-intelligence", label: "Code Intelligence", group: "Environment" },
];

const GROUP_ORDER = ["Core", "Connectivity", "Control", "Extensions", "Environment"];

export function SettingsPage() {
  const { id: workspaceId, tab } = useParams();
  const navigate = useNavigate();
  const activeTab = tab || "general";
  const wsId = workspaceId || "workspace-1";

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        <nav className="w-52 shrink-0 border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 overflow-y-auto">
          {GROUP_ORDER.map((group) => (
            <div key={group}>
              <div className="px-4 pt-4 pb-1 text-2xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {group}
              </div>
              {SETTINGS_TABS.filter(t => t.group === group).map((t) => (
                <button
                  key={t.id}
                  onClick={() => navigate(`/workspace/${wsId}/settings/${t.id}`)}
                  className={`w-full text-left px-4 py-1.5 text-sm transition-colors ${
                    activeTab === t.id
                      ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-medium border-r-2 border-blue-600"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-900"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {activeTab === "general" && <GeneralTab wsId={wsId} />}
          {activeTab === "chat" && <ChatTab wsId={wsId} />}
          {activeTab === "agent-personalization" && <AgentPersonalizationTab wsId={wsId} />}
          {activeTab === "models" && <ModelsTab wsId={wsId} />}
          {activeTab === "channels" && <ChannelsTab wsId={wsId} />}
          {activeTab === "integration" && <IntegrationTab wsId={wsId} />}
          {activeTab === "rules" && <RulesTab wsId={wsId} />}
          {activeTab === "permissions" && <PermissionsTab wsId={wsId} />}
          {activeTab === "subagent" && <SubagentTab wsId={wsId} />}
          {activeTab === "skills" && <SkillsTab wsId={wsId} />}
          {activeTab === "mcp" && <MCPTab wsId={wsId} />}
          {activeTab === "reviewer" && <ReviewerTab wsId={wsId} />}
          {activeTab === "terminal" && <TerminalTab wsId={wsId} />}
          {activeTab === "editor" && <EditorTab wsId={wsId} />}
          {activeTab === "code-intelligence" && <CodeIntelligenceTab wsId={wsId} />}
        </div>
      </div>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200">{title}</h3>
      {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-2">{description}</p>}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md px-4 py-3 space-y-2">
        {children}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type, className }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
      <input
        type={type || "text"}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full text-sm px-2.5 py-1.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
}

function GeneralTab({ wsId }: { wsId: string }) {
  const { data: status } = useQuery({
    queryKey: ["workspace-status", wsId],
    queryFn: () => apiFetch(`/workspace/${wsId}/status`).then(r => r.json()),
  });
  const { data: sessions } = useQuery({
    queryKey: ["sessions", wsId],
    queryFn: () => apiFetch(`/workspace/${wsId}/sessions`).then(r => r.json()),
    refetchInterval: 10000,
  });

  return (
    <div className="max-w-lg">
      <Section title="Workspace" description="Information about the current workspace">
        <div className="text-xs text-gray-600 dark:text-gray-400">
          Path: <code className="font-mono">{status?.path || "loading..."}</code>
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400">
          Approval mode: <span className="font-medium">{status?.config?.approval || "manual"}</span>
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400">
          Status: <span className="font-medium">{status?.status || "loading..."}</span>
        </div>
      </Section>
      <Section title="Sessions" description="Session statistics">
        <div className="text-xs text-gray-600 dark:text-gray-400">
          Total: <span className="font-medium">{Array.isArray(sessions) ? sessions.length : "..."}</span>
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400">
          Active: <span className="font-medium">{Array.isArray(sessions) ? sessions.filter((s: any) => s.status === "active").length : "..."}</span>
        </div>
      </Section>
    </div>
  );
}

function ChatTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Chat Settings" description="Configure chat behavior">
        <Input label="Default Model" value="" onChange={() => {}} placeholder="gpt-4o" />
        <Input label="System Prompt" value="" onChange={() => {}} placeholder="You are a helpful AI assistant..." />
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Temperature</label>
          <input type="range" min="0" max="2" step="0.1" defaultValue="0.7" className="w-full" />
          <span className="text-xs text-gray-500">0.7</span>
        </div>
      </Section>
    </div>
  );
}

function AgentPersonalizationTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Agent Identity" description="Personalize your AI agent">
        <Input label="Agent Name" value="" onChange={() => {}} placeholder="OpenVICode Agent" />
      </Section>
      <Section title="Personality" description="Describe the agent's personality and behavior">
        <textarea
          className="w-full text-sm px-2.5 py-1.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 h-24 resize-none"
          placeholder="The agent is helpful, concise, and writes clean code..."
        />
      </Section>
      <Section title="Instructions" description="Custom instructions the agent follows for every task">
        <textarea
          className="w-full text-sm px-2.5 py-1.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 h-32 resize-none"
          placeholder="- Always explain your reasoning&#10;- Prefer simple solutions&#10;- Write tests for new features"
        />
      </Section>
    </div>
  );
}

const PROVIDER_TEMPLATES: Record<string, { baseUrl: string; models: string[] }> = {
  ollama: { baseUrl: "http://localhost:11434", models: ["llama3", "mistral", "codellama", "phi"] },
  anthropic: { baseUrl: "https://api.anthropic.com", models: ["claude-sonnet-4-20250514", "claude-sonnet-4", "claude-3-5-haiku"] },
  openai: { baseUrl: "https://api.openai.com/v1", models: ["gpt-4o", "gpt-4o-mini", "o3", "o4-mini"] },
  openrouter: { baseUrl: "https://openrouter.ai/api/v1", models: ["anthropic/claude-sonnet-4", "openai/gpt-4o", "google/gemini-2.5-pro"] },
  google: { baseUrl: "https://generativelanguage.googleapis.com", models: ["gemini-2.5-pro", "gemini-2.5-flash"] },
  groq: { baseUrl: "https://api.groq.com/openai/v1", models: ["llama-3.3-70b-versatile", "mixtral-8x7b-32768"] },
};

function ModelsTab({ wsId }: { wsId: string }) {
  const queryClient = useQueryClient();
  const { data: providers, isLoading } = useQuery({
    queryKey: ["providers", wsId],
    queryFn: () => apiFetch(`/workspace/${wsId}/providers`).then(r => r.json()),
  });

  const updateMutation = useMutation({
    mutationFn: (p: ProviderRef[]) =>
      apiFetch(`/workspace/${wsId}/providers`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      }).then(r => r.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["providers", wsId] }),
  });

  const [newProvider, setNewProvider] = useState<ProviderRef>({
    name: "", provider: "openai", apiKey: "", baseUrl: "", model: "", enabled: true,
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const providerList: ProviderRef[] = Array.isArray(providers) ? providers : [];

  const handleAdd = () => {
    if (!newProvider.name.trim()) return;
    const tmpl = PROVIDER_TEMPLATES[newProvider.provider];
    const p: ProviderRef = {
      ...newProvider,
      baseUrl: newProvider.baseUrl || tmpl?.baseUrl || "",
      model: newProvider.model || tmpl?.models[0] || "",
    };
    updateMutation.mutate([...providerList, p]);
    setNewProvider({ name: "", provider: "openai", apiKey: "", baseUrl: "", model: "", enabled: true });
    setShowAddForm(false);
  };

  const handleToggle = (index: number) => {
    const updated = providerList.map((p, i) => i === index ? { ...p, enabled: !p.enabled } : p);
    updateMutation.mutate(updated);
  };

  const handleDelete = (index: number) => {
    const updated = providerList.filter((_, i) => i !== index);
    updateMutation.mutate(updated);
  };

  const handleChange = (index: number, field: keyof ProviderRef, value: string | boolean) => {
    const updated = providerList.map((p, i) => i === index ? { ...p, [field]: value } : p);
    updateMutation.mutate(updated);
  };

  return (
    <div className="max-w-lg">
      <Section title="Model Providers" description="Configure AI model providers and API keys">
        {providerList.map((p, i) => (
          <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{p.name}</span>
                <span className="text-2xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 uppercase">{p.provider}</span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5">
                {p.model && <span>Model: {p.model}</span>}
                {p.apiKey && <span className="ml-2">Key: ••••{p.apiKey.slice(-4)}</span>}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="text" value={p.model || ""}
                  onChange={e => handleChange(i, "model", e.target.value)}
                  className="text-xs px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 w-32"
                  placeholder="model name"
                />
                <input
                  type="password" value={p.apiKey || ""}
                  onChange={e => handleChange(i, "apiKey", e.target.value)}
                  className="text-xs px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 w-24"
                  placeholder="API key"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 ml-2">
              <button onClick={() => handleToggle(i)} className={`text-xs px-2 py-0.5 rounded ${p.enabled ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300" : "bg-gray-100 dark:bg-gray-800 text-gray-500"}`}>
                {p.enabled ? "On" : "Off"}
              </button>
              <button onClick={() => handleDelete(i)} className="text-xs px-2 py-0.5 rounded bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 hover:bg-red-100">
                Remove
              </button>
            </div>
          </div>
        ))}

        {showAddForm && (
          <div className="border border-gray-200 dark:border-gray-700 rounded-md p-3 mt-2 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newProvider.provider}
                onChange={e => {
                  const prov = e.target.value;
                  const tmpl = PROVIDER_TEMPLATES[prov];
                  setNewProvider({
                    ...newProvider, provider: prov,
                    baseUrl: tmpl?.baseUrl || "",
                    model: tmpl?.models[0] || "",
                    name: prov,
                  });
                }}
                className="text-sm px-2 py-1.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="ollama">Ollama</option>
                <option value="openrouter">OpenRouter</option>
                <option value="google">Google</option>
                <option value="groq">Groq</option>
              </select>
              <Input label="Name" value={newProvider.name} onChange={v => setNewProvider({ ...newProvider, name: v })} />
            </div>
            <Input label="API Key" value={newProvider.apiKey || ""} onChange={v => setNewProvider({ ...newProvider, apiKey: v })} type="password" />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Base URL" value={newProvider.baseUrl || ""} onChange={v => setNewProvider({ ...newProvider, baseUrl: v })} />
              <Input label="Model" value={newProvider.model || ""} onChange={v => setNewProvider({ ...newProvider, model: v })} />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setShowAddForm(false)} className="text-xs px-3 py-1 rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400">Cancel</button>
              <button onClick={handleAdd} className="text-xs px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700">Add Provider</button>
            </div>
          </div>
        )}

        {!showAddForm && (
          <button onClick={() => setShowAddForm(true)} className="text-xs px-3 py-1.5 rounded border border-dashed border-gray-300 dark:border-gray-600 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-400 w-full mt-2">
            + Add Provider
          </button>
        )}
      </Section>
    </div>
  );
}

function ChannelsTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Channels" description="Configure communication channels">
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Slack</div>
            <div className="text-xs text-gray-500">Connect to Slack workspace</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Coming Soon</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Discord</div>
            <div className="text-xs text-gray-500">Connect to Discord server</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Coming Soon</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Email</div>
            <div className="text-xs text-gray-500">Process emails via IMAP</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Coming Soon</button>
        </div>
      </Section>
    </div>
  );
}

function IntegrationTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Integrations" description="Connect external services">
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">GitHub</div>
            <div className="text-xs text-gray-500">Access repositories and pull requests</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Coming Soon</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Jira</div>
            <div className="text-xs text-gray-500">Track issues and sprints</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Coming Soon</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Notion</div>
            <div className="text-xs text-gray-500">Sync documentation and wikis</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Coming Soon</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Linear</div>
            <div className="text-xs text-gray-500">Manage issues and projects</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Coming Soon</button>
        </div>
      </Section>
    </div>
  );
}

function RulesTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Custom Rules" description="Define rules that the agent follows">
        <div className="text-xs text-gray-500 mb-2">Rules are evaluated before every agent action.</div>
        <textarea
          className="w-full text-sm px-2.5 py-1.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-mono h-40 resize-none"
          placeholder="# Always get user confirmation before writing files&#10;# Never modify package-lock.json or yarn.lock&#10;# Run tests after making changes"
        />
        <div className="flex justify-end mt-1">
          <button className="text-xs px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700">Save Rules</button>
        </div>
      </Section>
    </div>
  );
}

function PermissionsTab({ wsId }: { wsId: string }) {
  const { data: status } = useQuery({
    queryKey: ["workspace-status", wsId],
    queryFn: () => apiFetch(`/workspace/${wsId}/status`).then(r => r.json()),
  });

  return (
    <div className="max-w-lg">
      <Section title="Approval Mode" description="How the agent handles permission requests">
        <div className="text-xs text-gray-600 dark:text-gray-400">
          Current mode: <span className="font-medium">{status?.config?.approval || "manual"}</span>
        </div>
        <div className="flex gap-2 mt-1">
          <button className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">Manual</button>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Auto</button>
        </div>
      </Section>
      <Section title="Default Permission Scope" description="Default duration for approved permissions">
        <div className="flex gap-2">
          {(["once", "session", "always"] as const).map(s => (
            <button key={s} className={`text-xs px-2 py-0.5 rounded ${s === "session" ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300" : "bg-gray-100 dark:bg-gray-800 text-gray-500"}`}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Permission Requests" description="Recent permission requests from the agent">
        <div className="text-xs text-gray-500">No pending permission requests.</div>
      </Section>
    </div>
  );
}

function SubagentTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Subagent Configuration" description="Configure sub-agents for parallel task execution">
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Max Sub-agents</div>
            <div className="text-xs text-gray-500">Maximum number of concurrent sub-agents</div>
          </div>
          <select className="text-sm px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800">
            <option>1</option><option>2</option><option selected>3</option><option>5</option><option>10</option>
          </select>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Sub-agent Model</div>
            <div className="text-xs text-gray-500">Model used for sub-agent tasks</div>
          </div>
          <select className="text-sm px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800">
            <option>gpt-4o-mini</option><option>gpt-4o</option><option>claude-sonnet-4</option>
          </select>
        </div>
      </Section>
    </div>
  );
}

function SkillsTab({ wsId }: { wsId: string }) {
  const queryClient = useQueryClient();
  const { data: skills } = useQuery({
    queryKey: ["skills", wsId],
    queryFn: () => apiFetch(`/workspace/${wsId}/skills`).then(r => r.json()),
  });
  const skillList: SkillRef[] = Array.isArray(skills) ? skills : [];

  return (
    <div className="max-w-lg">
      <Section title="Skills" description="Loadable skill modules that extend agent capabilities">
        {skillList.length === 0 ? (
          <div className="text-xs text-gray-500">No skills configured.</div>
        ) : (
          skillList.map((s, i) => (
            <div key={i} className="flex items-center justify-between py-1 border-b border-gray-100 dark:border-gray-800 last:border-0">
              <div>
                <div className="text-sm text-gray-800 dark:text-gray-200 font-mono">{s.name}</div>
                <div className="text-xs text-gray-500 truncate max-w-xs">{s.path}</div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded ${s.enabled ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300" : "bg-gray-100 dark:bg-gray-800 text-gray-500"}`}>
                {s.enabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          ))
        )}
      </Section>
    </div>
  );
}

function MCPTab({ wsId }: { wsId: string }) {
  const queryClient = useQueryClient();
  const { data: mcp } = useQuery({
    queryKey: ["mcp", wsId],
    queryFn: () => apiFetch(`/workspace/${wsId}/mcp`).then(r => r.json()),
  });
  const mcpList: MCPRef[] = Array.isArray(mcp) ? mcp : [];

  return (
    <div className="max-w-lg">
      <Section title="MCP Connectors" description="Model Context Protocol connectors for external tools">
        {mcpList.length === 0 ? (
          <div className="text-xs text-gray-500">No MCP connectors configured.</div>
        ) : (
          mcpList.map((c, i) => (
            <div key={i} className="flex items-center justify-between py-1 border-b border-gray-100 dark:border-gray-800 last:border-0">
              <div>
                <div className="text-sm text-gray-800 dark:text-gray-200 font-mono">{c.name}</div>
                <div className="text-xs text-gray-500">
                  {c.transport === "stdio" ? c.command : c.url}
                </div>
              </div>
              <span className={`text-2xs px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 uppercase`}>
                {c.transport}
              </span>
            </div>
          ))
        )}
      </Section>
    </div>
  );
}

function ReviewerTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Code Reviewer" description="Configure automated code review settings">
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Review on Save</div>
            <div className="text-xs text-gray-500">Automatically review code when files are saved</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Off</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Review Depth</div>
            <div className="text-xs text-gray-500">How thorough the review should be</div>
          </div>
          <select className="text-sm px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800">
            <option>Basic</option><option selected>Standard</option><option>Deep</option>
          </select>
        </div>
      </Section>
    </div>
  );
}

function TerminalTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Terminal" description="Terminal integration settings">
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Shell</div>
            <div className="text-xs text-gray-500">Default shell for command execution</div>
          </div>
          <select className="text-sm px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800">
            <option selected>powershell</option><option>cmd</option><option>bash (WSL)</option>
          </select>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Command Approval</div>
            <div className="text-xs text-gray-500">Require approval before running terminal commands</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">On</button>
        </div>
      </Section>
    </div>
  );
}

function EditorTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Editor" description="Code editor preferences">
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Tab Size</div>
            <div className="text-xs text-gray-500">Number of spaces per indentation level</div>
          </div>
          <select className="text-sm px-2 py-0.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800">
            <option>2</option><option selected>4</option><option>8</option>
          </select>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Word Wrap</div>
            <div className="text-xs text-gray-500">Wrap long lines in the editor</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">Off</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Format on Save</div>
            <div className="text-xs text-gray-500">Auto-format code when saving files</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">On</button>
        </div>
      </Section>
    </div>
  );
}

function CodeIntelligenceTab({ wsId }: { wsId: string }) {
  return (
    <div className="max-w-lg">
      <Section title="Code Intelligence" description="Code analysis and intelligence features">
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Language Servers</div>
            <div className="text-xs text-gray-500">Enable LSP-based code intelligence</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">On</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Autocomplete</div>
            <div className="text-xs text-gray-500">AI-powered code completions</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">On</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Go to Definition</div>
            <div className="text-xs text-gray-500">Navigate to symbol definitions</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">On</button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div>
            <div className="text-sm text-gray-800 dark:text-gray-200">Find References</div>
            <div className="text-xs text-gray-500">Search for symbol references across the codebase</div>
          </div>
          <button className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">On</button>
        </div>
      </Section>
    </div>
  );
}
