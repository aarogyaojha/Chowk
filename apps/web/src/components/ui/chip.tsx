import type { HTMLAttributes } from "react";

export type ChipVariant = "default" | "primary" | "muted";

const VARIANTS: Record<ChipVariant, string> = {
  default: "border-border bg-card text-foreground",
  primary: "border-transparent bg-accent-surface text-primary-text",
  muted: "border-border bg-muted text-muted-foreground",
};

export function Chip({
  variant = "default",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: ChipVariant }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
