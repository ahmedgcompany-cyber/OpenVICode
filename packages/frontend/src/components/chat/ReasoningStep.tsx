interface ReasoningStepProps {
  label: string;
  status: "start" | "complete" | "error";
}

export function ReasoningStep({ label, status }: ReasoningStepProps) {
  const icon =
    status === "start" ? "⏳" : status === "complete" ? "✅" : "❌";
  const color =
    status === "start"
      ? "text-blue-600 dark:text-blue-400"
      : status === "complete"
        ? "text-green-600 dark:text-green-400"
        : "text-red-600 dark:text-red-400";

  return (
    <div className="flex gap-3 items-center">
      <span className="text-xs">{icon}</span>
      <span className={`text-small ${color}`}>{label}</span>
    </div>
  );
}
