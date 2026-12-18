import { useId } from "react";

export function Logo({ size = "md" }: { size?: "sm" | "md" }) {
  const gradId = useId();
  const iconSize = size === "sm" ? 28 : 32;
  const textClass = size === "sm" ? "text-[20px]" : "text-[22px]";

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8B3DF0" />
            <stop offset="1" stopColor="#3B28D6" />
          </linearGradient>
        </defs>
        <circle cx="15" cy="15" r="10" fill="none" stroke={`url(#${gradId})`} strokeWidth="6" />
        <rect
          x="16"
          y="17"
          width="16"
          height="6"
          rx="3"
          transform="rotate(45 16 17)"
          fill={`url(#${gradId})`}
        />
      </svg>
      <span className={`font-heading font-bold tracking-tight text-foreground ${textClass}`}>
        Qevyra
      </span>
    </span>
  );
}
