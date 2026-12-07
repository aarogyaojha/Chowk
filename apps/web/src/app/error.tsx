"use client";
import { useEffect } from "react";
import { Placeholder } from "../components/ui/placeholder";
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main>
      <Placeholder title="Something went wrong" />
      <div className="px-4">
        <button className="min-h-11 min-w-11 rounded border px-4" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
