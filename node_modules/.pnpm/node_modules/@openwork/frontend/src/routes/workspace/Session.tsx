import { useParams } from "react-router";
import { Transcript } from "../../components/chat/Transcript.tsx";
import { Composer } from "../../components/chat/Composer.tsx";
import { PermissionModal } from "../../components/permissions/PermissionModal.tsx";
import { useSSE } from "../../hooks/useSSE.ts";
import { usePermission } from "../../hooks/usePermission.ts";
import { useState, useCallback, useEffect, useRef } from "react";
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

export function SessionPage() {
  const { id: workspaceId } = useParams();
  const wsId = workspaceId || "workspace-1";
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [pendingPerm, setPendingPerm] = useState<PermissionRequest | null>(null);

  const sseUrlStr = sessionId ? sseUrlHelper(`/workspace/${wsId}/events`) : null;
  const { events, connected } = useSSE(sseUrlStr);
  const { approveMutation, denyMutation } = usePermission(wsId);
  const sessionIdRef = useRef(sessionId);
  sessionIdRef.current = sessionId;

  useEffect(() => {
    const lastPerm = events.filter(e => e.type === "permission").pop();
    if (lastPerm?.type === "permission") {
      const req = (lastPerm as any).request as PermissionRequest;
      if (req && req.status === "pending") {
        setPendingPerm(req);
      }
    }
  }, [events]);

  const handleSend = useCallback(async (prompt: string) => {
    let sid = sessionIdRef.current;
    if (!sid) {
      const r = await apiFetch(`/workspace/${wsId}/sessions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const session = await r.json();
      sid = session.id;
      setSessionId(sid);
    }
    await apiFetch(`/workspace/${wsId}/commands`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, sessionId: sid }),
    });
  }, [wsId]);

  return (
    <div className="flex-1 flex flex-col">
      <Transcript events={events} />
      <Composer onSend={handleSend} disabled={!connected && !!sessionId} />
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
