"use client";

import { useEffect } from "react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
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
    <main className="flex min-h-dvh items-center bg-background py-16 text-foreground">
      <Container>
        <Card className="mx-auto max-w-md space-y-4 p-8 text-center">
          <p className="text-sm font-medium tracking-[0.02em] text-destructive">Error</p>
          <h1 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[36px]">
            Something went wrong
          </h1>
          <p className="text-base leading-[1.6] text-muted-foreground">
            An unexpected error occurred while loading this page.
          </p>
          <div className="pt-2">
            <Button onClick={reset}>Try again</Button>
          </div>
        </Card>
      </Container>
    </main>
  );
}
