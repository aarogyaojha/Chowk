import type { ReactNode } from "react";

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">{children}</table>
    </div>
  );
}
