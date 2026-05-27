interface StatusBarProps {
  connected: boolean;
  model?: string;
  tokenCount?: number;
  cost?: number;
}

export function StatusBar({ connected, model, tokenCount, cost }: StatusBarProps) {
  return (
    <div className="h-7 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex items-center px-3 gap-3 text-2xs text-gray-500">
      <span
        className={`inline-block w-1.5 h-1.5 rounded-full ${
          connected ? "bg-green-500" : "bg-amber-500 animate-pulse-subtle"
        }`}
      />
      <span>{connected ? "Connected" : "Connecting..."}</span>
      {model && (
        <>
          <span className="w-px h-3 bg-gray-300 dark:bg-gray-700" />
          <span>{model}</span>
        </>
      )}
      {tokenCount !== undefined && (
        <>
          <span className="w-px h-3 bg-gray-300 dark:bg-gray-700" />
          <span>{tokenCount} tokens</span>
        </>
      )}
      {cost !== undefined && (
        <>
          <span className="w-px h-3 bg-gray-300 dark:bg-gray-700" />
          <span>${cost.toFixed(4)}</span>
        </>
      )}
    </div>
  );
}
