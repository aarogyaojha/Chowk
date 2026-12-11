import Link from "next/link";
import { Container } from "../components/ui/container";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center bg-[var(--surface-bg)] text-[var(--text-primary)]">
      <Container className="py-16">
        <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center">
          <h1 className="text-2xl font-bold">Page not found</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            The shop or page you are looking for could not be found.
          </p>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
          >
            Go home
          </Link>
        </div>
      </Container>
    </main>
  );
}
