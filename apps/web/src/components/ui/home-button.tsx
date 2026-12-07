"use client";
import { useRouter } from "next/navigation";
export function HomeButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.push("/")}
      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border px-4 py-2 focus-visible:outline-2"
    >
      Home
    </button>
  );
}
