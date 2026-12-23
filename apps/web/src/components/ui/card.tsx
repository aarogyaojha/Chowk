import type { HTMLAttributes } from "react";

export type CardVariant = "default" | "gs";

export function Card({
  variant = "default",
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) {
  const padding = variant === "gs" ? "p-3 sm:p-4" : "p-6";
  return (
    <div
      className={`rounded-2xl border border-border bg-card ${padding} ${className}`}
      {...props}
    />
  );
}
