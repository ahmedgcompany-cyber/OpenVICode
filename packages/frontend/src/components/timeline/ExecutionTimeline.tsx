import type { SSEEvent } from "../../hooks/useSSE.ts";

interface TimelineProps {
  events: SSEEvent[];
}

export function ExecutionTimeline({ events }: TimelineProps) {
  const steps = events.filter((e) => e.type === "step");
  const toolCalls = events.filter((e) => e.type === "tool_call");

  return (
    <div className="w-64 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 overflow-y-auto">
      <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-800">
        <span className="text-small font-medium text-gray-700 dark:text-gray-300">
          Timeline
        </span>
      </div>
      <div className="px-3 py-2 space-y-2">
        {steps.length === 0 && toolCalls.length === 0 && (
          <div className="text-2xs text-gray-400 text-center py-4">
            No activity yet
          </div>
        )}
        {steps.map((step, i) => (
          <div key={`s-${i}`} className="flex items-center gap-2 text-2xs">
            <span className={`w-1.5 h-1.5 rounded-full ${
              step.status === "start" ? "bg-blue-400 animate-pulse-subtle" :
              step.status === "complete" ? "bg-green-400" : "bg-red-400"
            }`} />
            <span className="text-gray-600 dark:text-gray-400">{step.label as string}</span>
          </div>
        ))}
        {toolCalls.map((tc, i) => (
          <div key={`t-${i}`} className="flex items-center gap-2 text-2xs text-gray-500">
            <span className="text-gray-400">🔧</span>
            <span>{tc.tool as string}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
