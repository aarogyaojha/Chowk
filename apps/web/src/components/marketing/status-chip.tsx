import type { StatusTone } from "../../content/site";

const TONE_STYLES: Record<StatusTone, string> = {
  received: "bg-[var(--status-received-bg)] text-[var(--status-received-fg)]",
  progress: "bg-[var(--status-progress-bg)] text-[var(--status-progress-fg)]",
  ready: "bg-[var(--status-ready-bg)] text-[var(--status-ready-fg)]",
  completed: "bg-[var(--status-completed-bg)] text-[var(--status-completed-fg)]",
};

export function StatusChip({
  tone,
  label,
  withDot = false,
  className = "",
}: {
  tone: StatusTone;
  label: string;
  withDot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ${TONE_STYLES[tone]} ${className}`}
    >
      {withDot ? <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" /> : null}
      {label}
    </span>
  );
}
