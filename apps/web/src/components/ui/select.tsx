import { useId, type SelectHTMLAttributes } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
}

export function Select({ label, error, options, id, className = "", ...props }: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className="space-y-1.5">
      {label ? (
        <label htmlFor={selectId} className="block text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        className={`min-h-11 w-full rounded-lg border bg-[var(--surface-card)] px-3.5 py-2 text-base text-[var(--text-primary)] disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] ${
          error ? "border-red-600" : "border-[var(--border-subtle)]"
        } ${className}`}
        aria-invalid={error ? true : undefined}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs font-medium text-red-700">{error}</p> : null}
    </div>
  );
}
