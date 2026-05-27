import { HashRouter, Routes, Route, Navigate, useParams, useNavigate } from "react-router";
import { Sidebar } from "./components/layout/Sidebar.tsx";
import { StatusBar } from "./components/layout/StatusBar.tsx";
import { HotReloadBanner } from "./components/layout/HotReloadBanner.tsx";
import { SessionPage } from "./routes/workspace/Session.tsx";
import { SessionDetailPage } from "./routes/workspace/SessionDetail.tsx";
import { SettingsPage } from "./routes/workspace/Settings.tsx";
import { useAppStore } from "./stores/app.ts";
import { useQuery } from "@tanstack/react-query";
import { useSSE } from "./hooks/useSSE.ts";
import { useState, useEffect, useCallback } from "react";
import { apiFetch, sseUrl } from "./api.ts";

function WorkspaceLayout() {
  const { id: workspaceId } = useParams();
  const { sidebarOpen } = useAppStore();
  const navigate = useNavigate();
  const wsId = workspaceId || "workspace-1";
  const [reloadBannerVisible, setReloadBannerVisible] = useState(false);
  const [reloadReason, setReloadReason] = useState("");

  const { data: workspaces } = useQuery({
    queryKey: ["workspaces"],
    queryFn: () => apiFetch("/workspace").then(r => r.json()),
    refetchInterval: 30000,
  });

  const firstWsId = Array.isArray(workspaces) && workspaces.length > 0
    ? workspaces[0].id
    : wsId;

  const sseUrlStr = firstWsId ? sseUrl(`/workspace/${firstWsId}/events`) : null;
  const { events, connected } = useSSE(sseUrlStr);

  useEffect(() => {
    const reloadEvent = events.filter(e => e.type === "reload_required").pop();
    if (reloadEvent) {
      setReloadReason((reloadEvent as any).reason || "Configuration changed");
      setReloadBannerVisible(true);
    }
  }, [events]);

  const handleReload = useCallback(async () => {
    try {
      await apiFetch(`/workspace/${firstWsId}/reload`, { method: "POST" });
    } catch {}
    setReloadBannerVisible(false);
  }, [firstWsId]);

  const handleNewSession = useCallback(() => {
    navigate(`/workspace/${firstWsId}/session`);
  }, [firstWsId, navigate]);

  return (
    <div className="h-screen flex flex-col">
      <HotReloadBanner
        visible={reloadBannerVisible}
        reason={reloadReason}
        onReload={handleReload}
      />
      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && (
          <Sidebar
            workspaceId={firstWsId}
            onNewSession={handleNewSession}
          />
        )}
        <main className="flex-1 flex flex-col overflow-hidden">
          <Routes>
            <Route
              path="/"
              element={<Navigate to={`/workspace/${firstWsId}/session`} replace />}
            />
            <Route
              path="/workspace/:id/session"
              element={<SessionPage />}
            />
            <Route
              path="/workspace/:id/session/:sessionId"
              element={<SessionDetailPage />}
            />
            <Route
              path="/workspace/:id/settings/:tab"
              element={<SettingsPage />}
            />
            <Route path="*" element={<div className="p-8">404 — Not found</div>} />
          </Routes>
        </main>
      </div>
      <StatusBar connected={connected} />
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <WorkspaceLayout />
    </HashRouter>
  );
}
