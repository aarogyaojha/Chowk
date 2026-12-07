import type { HTMLAttributes } from "react";
export function Container({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`mx-auto w-full px-4 sm:px-6 md:px-8 xl:max-w-7xl ${className}`} {...props} />
  );
}
