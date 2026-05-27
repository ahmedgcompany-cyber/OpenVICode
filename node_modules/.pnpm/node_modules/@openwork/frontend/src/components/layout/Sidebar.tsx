import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../../api.ts";

interface Workspace {
  id: string;
  path: string;
}

interface Session {
  id: string;
  workspaceId: string;
  status: string;
}

export function Sidebar({
  workspaceId,
  sessionId,
  onNewSession,
}: {
  workspaceId: string;
  sessionId?: string;
  onNewSession: () => void;
}) {
  const { data: sessions } = useQuery({
    queryKey: ["sessions", workspaceId],
    queryFn: () =>
      apiFetch(`/workspace/${workspaceId}/sessions`).then(
        (r) => r.json() as Promise<Session[]>
      ),
    refetchInterval: 5000,
  });

  return (
    <aside className="w-60 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
      <div className="px-3 py-3 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <span className="text-h3">OpenVICode</span>
        </div>
        <div className="text-small text-gray-500 mt-1 truncate">
          ws: {workspaceId.slice(0, 8)}
        </div>
      </div>

      <div className="px-3 py-2 flex items-center justify-between">
        <span className="text-small font-medium text-gray-700 dark:text-gray-300">
          Sessions
        </span>
        <button
          onClick={onNewSession}
          className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
        >
          + New
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2">
        {sessions?.map((s) => (
          <Link
            key={s.id}
            to={`/workspace/${workspaceId}/session/${s.id}`}
            className={`block px-2 py-1.5 rounded text-sm mb-0.5 transition-colors ${
              s.id === sessionId
                ? "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
            }`}
          >
            <div className="truncate text-small">{s.id.slice(0, 8)}</div>
            <div className="text-2xs text-gray-400">{s.status}</div>
          </Link>
        ))}
        {sessions?.length === 0 && (
          <div className="text-small text-gray-400 px-2 py-4 text-center">
            No sessions yet
          </div>
        )}
      </nav>

      <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-800">
        <Link
          to={`/workspace/${workspaceId}/settings/general`}
          className="block text-small text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 py-1"
        >
          Settings
        </Link>
      </div>
    </aside>
  );
}
