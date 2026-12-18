export function Spinner({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]"
      role="status"
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border-subtle)] border-t-[var(--accent)]" />
      <span>{label}</span>
    </div>
  );
}
