"use client";

import { useEffect } from "react";
import { Button } from "../components/ui/button";
import { Container } from "../components/ui/container";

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
    <main className="flex min-h-dvh items-center bg-[var(--surface-bg)] text-[var(--text-primary)]">
      <Container className="py-12">
        <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            An unexpected error occurred while loading this page.
          </p>
          <Button onClick={reset}>Try again</Button>
        </div>
      </Container>
    </main>
  );
}
