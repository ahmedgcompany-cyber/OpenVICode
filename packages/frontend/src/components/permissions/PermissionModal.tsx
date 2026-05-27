import { useState, useEffect } from "react";

interface PermissionRequest {
  id: string;
  action: string;
  target: string;
  reason: string;
  scope: string;
  expiresAt: string;
}

interface PermissionModalProps {
  request: PermissionRequest | null;
  onApprove: (scope: "once" | "session" | "always") => void;
  onDeny: () => void;
}

export function PermissionModal({ request, onApprove, onDeny }: PermissionModalProps) {
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (!request) return;
    setTimeLeft(30);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onDeny();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [request, onDeny]);

  if (!request) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 w-[420px] max-w-full mx-4">
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Permission Required</span>
            <span className={`text-xs px-2 py-0.5 rounded ${
              timeLeft > 20 ? "bg-green-100 text-green-700" :
              timeLeft > 10 ? "bg-amber-100 text-amber-700" :
              "bg-red-100 text-red-700"
            }`}>
              {timeLeft}s
            </span>
          </div>
        </div>
        <div className="px-4 py-3 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-400">
              {request.action}
            </span>
            <code className="text-xs font-mono text-gray-800 dark:text-gray-200">
              {request.target}
            </code>
          </div>
          <p className="text-small text-gray-600 dark:text-gray-400">
            {request.reason}
          </p>
        </div>
        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-950 border-t border-gray-200 dark:border-gray-700 flex flex-wrap gap-2 justify-end">
          <button
            onClick={onDeny}
            className="px-3 py-1.5 text-xs rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Deny
          </button>
          <button
            onClick={() => onApprove("once")}
            className="px-3 py-1.5 text-xs rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Allow Once
          </button>
          <button
            onClick={() => onApprove("session")}
            className="px-3 py-1.5 text-xs rounded-md bg-blue-700 text-white hover:bg-blue-800 transition-colors"
          >
            Allow Session
          </button>
          <button
            onClick={() => onApprove("always")}
            className="px-3 py-1.5 text-xs rounded-md bg-blue-800 text-white hover:bg-blue-900 transition-colors"
          >
            Always Allow
          </button>
        </div>
      </div>
    </div>
  );
}
