import { useMutation } from "@tanstack/react-query";
import { apiFetch } from "../api.ts";

interface PermissionResponse {
  id: string;
  status: string;
}

export function usePermission(workspaceId: string) {
  const approveMutation = useMutation({
    mutationFn: async ({
      permissionId,
      scope,
    }: {
      permissionId: string;
      scope: "once" | "session" | "always";
    }) => {
      const res = await apiFetch(
        `/workspace/${workspaceId}/permissions/${permissionId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision: "approved", scope }),
        }
      );
      return res.json() as Promise<PermissionResponse>;
    },
  });

  const denyMutation = useMutation({
    mutationFn: async (permissionId: string) => {
      const res = await apiFetch(
        `/workspace/${workspaceId}/permissions/${permissionId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision: "denied", scope: "once" }),
        }
      );
      return res.json() as Promise<PermissionResponse>;
    },
  });

  return { approveMutation, denyMutation };
}
