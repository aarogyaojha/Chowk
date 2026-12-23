import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger"
  | "ghost"
  | "gs-primary"
  | "gs-secondary"
  | "gs-outline"
  | "gs-ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover border-transparent",
  secondary: "bg-card text-foreground border-input hover:bg-muted",
  danger: "bg-destructive text-white border-transparent hover:opacity-90",
  ghost: "bg-transparent text-foreground border-transparent hover:bg-muted",
  "gs-primary": "bg-primary text-primary-foreground hover:bg-primary-hover border-transparent",
  "gs-secondary": "bg-card text-foreground border-border hover:bg-muted",
  "gs-outline": "bg-transparent text-primary-text border-primary hover:bg-accent-surface",
  "gs-ghost": "bg-transparent text-foreground border-transparent hover:bg-muted",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full border px-6 py-2.5 text-base font-medium transition-transform duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
