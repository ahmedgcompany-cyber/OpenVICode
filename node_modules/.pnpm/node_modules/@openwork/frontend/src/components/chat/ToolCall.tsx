interface ToolCallProps {
  tool: string;
  args: unknown;
  result?: unknown;
}

export function ToolCall({ tool, args, result }: ToolCallProps) {
  return (
    <div className="flex gap-3 items-start">
      <span className="text-xs text-gray-400 mt-0.5 shrink-0">🔧</span>
      <div className="flex-1">
        <div className="text-xs font-medium text-gray-500 mb-1">
          {tool}({JSON.stringify(args).slice(0, 80)})
        </div>
        {result !== undefined && (
          <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 rounded px-2 py-1 font-mono">
            {JSON.stringify(result, null, 2).slice(0, 200)}
          </div>
        )}
      </div>
    </div>
  );
}
