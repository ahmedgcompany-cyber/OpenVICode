interface FileDiffProps {
  path: string;
  oldContent?: string;
  newContent?: string;
}

export function FileDiff({ path, oldContent, newContent }: FileDiffProps) {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden">
      <div className="px-3 py-1.5 bg-gray-50 dark:bg-gray-900 text-xs font-mono text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
        {path}
      </div>
      {oldContent && (
        <pre className="px-3 py-2 text-xs font-mono bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200 overflow-x-auto">
          - {oldContent}
        </pre>
      )}
      {newContent && (
        <pre className="px-3 py-2 text-xs font-mono bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-200 overflow-x-auto">
          + {newContent}
        </pre>
      )}
    </div>
  );
}
