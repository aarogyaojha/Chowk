import type { HTMLAttributes } from "react";

export type BadgeVariant = "neutral" | "success" | "warning" | "danger" | "info";

const VARIANTS: Record<BadgeVariant, string> = {
  neutral: "bg-muted text-foreground border-border",
  success: "bg-[var(--status-ready-bg)] text-[var(--status-ready-fg)] border-transparent",
  warning: "bg-[var(--status-progress-bg)] text-[var(--status-progress-fg)] border-transparent",
  danger: "bg-destructive/15 text-destructive border-destructive/30",
  info: "bg-[var(--status-received-bg)] text-[var(--status-received-fg)] border-transparent",
};

export function Badge({
  variant = "neutral",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
