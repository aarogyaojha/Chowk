import type { ReactNode } from "react";

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">{children}</table>
    </div>
  );
}
