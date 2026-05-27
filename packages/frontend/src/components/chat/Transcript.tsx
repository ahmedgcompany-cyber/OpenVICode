import type { SSEEvent } from "../../hooks/useSSE.ts";
import { ToolCall } from "./ToolCall.tsx";
import { ReasoningStep } from "./ReasoningStep.tsx";
import { FileDiff } from "./FileDiff.tsx";

interface TranscriptProps {
  events: SSEEvent[];
}

export function Transcript({ events }: TranscriptProps) {
  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
      {events.map((ev, i) => {
        switch (ev.type) {
          case "thought":
            return (
              <div key={i} className="flex gap-3 items-start">
                <span className="text-xs text-gray-400 mt-0.5 shrink-0">🧠</span>
                <div className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 rounded-lg px-3 py-2">
                  {ev.content as string}
                </div>
              </div>
            );
          case "tool_call":
            return <ToolCall key={i} tool={ev.tool as string} args={ev.args} result={ev.result} />;
          case "step":
            return <ReasoningStep key={i} label={ev.label as string} status={ev.status as "start" | "complete" | "error"} />;
          case "result":
            return (
              <div key={i} className="flex gap-3 items-start">
                <span className="text-xs text-gray-400 mt-0.5 shrink-0">🤖</span>
                <div className="text-sm text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-700 whitespace-pre-wrap">
                  {ev.content as string}
                </div>
              </div>
            );
          case "error":
            return (
              <div key={i} className="flex gap-3 items-start">
                <span className="text-xs mt-0.5 shrink-0 text-red-500">⚠</span>
                <div className="text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950 rounded-lg px-3 py-2 border border-red-200 dark:border-red-800 whitespace-pre-wrap">
                  {(ev as any).content as string}
                </div>
              </div>
            );
          default:
            return null;
        }
      })}
      {events.length === 0 && (
        <div className="text-small text-gray-400 text-center py-12">
          Send a prompt to start a session
        </div>
      )}
    </div>
  );
}
