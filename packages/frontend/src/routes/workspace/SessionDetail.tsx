import { useParams } from "react-router";
import { Transcript } from "../../components/chat/Transcript.tsx";
import { Composer } from "../../components/chat/Composer.tsx";
import { ExecutionTimeline } from "../../components/timeline/ExecutionTimeline.tsx";
import { PermissionModal } from "../../components/permissions/PermissionModal.tsx";
import { useSSE } from "../../hooks/useSSE.ts";
import { usePermission } from "../../hooks/usePermission.ts";
import { useAppStore } from "../../stores/app.ts";
import { useState, useCallback, useEffect } from "react";
import { apiFetch, sseUrl as sseUrlHelper } from "../../api.ts";

type PermissionRequest = {
  id: string;
  status: string;
  action: string;
  target: string;
  reason: string;
  scope: string;
  expiresAt: string;
};

export function SessionDetailPage() {
  const { id: workspaceId, sessionId } = useParams();
  const { timelineOpen, toggleTimeline } = useAppStore();
  const wsId = workspaceId || "workspace-1";
  const [pendingPerm, setPendingPerm] = useState<PermissionRequest | null>(null);

  const sseUrlStr = sessionId ? sseUrlHelper(`/workspace/${wsId}/events`) : null;
  const { events, connected } = useSSE(sseUrlStr);
  const { approveMutation, denyMutation } = usePermission(wsId);

  const handleSend = useCallback(async (prompt: string) => {
    await apiFetch(`/workspace/${wsId}/commands`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, sessionId }),
    });
  }, [wsId, sessionId]);

  useEffect(() => {
    const lastPerm = events.filter(e => e.type === "permission").pop();
    if (lastPerm?.type === "permission") {
      const req = (lastPerm as any).request as PermissionRequest;
      if (req && req.status === "pending") {
        setPendingPerm(req);
      }
    }
  }, [events]);

  return (
    <div className="flex-1 flex">
      <div className="flex-1 flex flex-col">
        <div className="flex items-center px-4 py-1.5 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <span className="text-xs font-mono text-gray-500">Session: {sessionId?.slice(0, 8)}</span>
          <button
            onClick={toggleTimeline}
            className="ml-auto text-2xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            {timelineOpen ? "Hide" : "Show"} Timeline
          </button>
        </div>
        <Transcript events={events} />
        <Composer onSend={handleSend} disabled={!connected} />
      </div>
      {timelineOpen && <ExecutionTimeline events={events} />}
      <PermissionModal
        request={pendingPerm}
        onApprove={(scope) => {
          if (pendingPerm) approveMutation.mutate({ permissionId: pendingPerm.id, scope });
          setPendingPerm(null);
        }}
        onDeny={() => {
          if (pendingPerm) denyMutation.mutate(pendingPerm.id);
          setPendingPerm(null);
        }}
      />
    </div>
  );
}
