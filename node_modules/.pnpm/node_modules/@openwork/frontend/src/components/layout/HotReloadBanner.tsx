interface HotReloadBannerProps {
  reason?: string;
  onReload: () => void;
  visible: boolean;
}

export function HotReloadBanner({ reason, onReload, visible }: HotReloadBannerProps) {
  if (!visible) return null;

  return (
    <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-800 flex items-center justify-between">
      <span className="text-small text-amber-800 dark:text-amber-200">
        {reason || "Configuration changed"}
      </span>
      <button
        onClick={onReload}
        className="text-xs px-3 py-1 rounded bg-amber-200 dark:bg-amber-800 hover:bg-amber-300 dark:hover:bg-amber-700 text-amber-900 dark:text-amber-100 font-medium"
      >
        Reload
      </button>
    </div>
  );
}
