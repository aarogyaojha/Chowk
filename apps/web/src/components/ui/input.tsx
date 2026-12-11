import { useId, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, id, className = "", ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={inputId} className="block text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        className={`min-h-11 w-full rounded-lg border bg-[var(--surface-card)] px-3.5 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] ${
          error ? "border-red-600" : "border-[var(--border-subtle)]"
        } ${className}`}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-red-700">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-secondary)]">{hint}</p>
      ) : null}
    </div>
  );
}
