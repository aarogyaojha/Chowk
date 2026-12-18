"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import type { PublicPlatformSettings } from "@chowk/shared";
import { apiFetch } from "../../lib/api-client";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Spinner } from "../../components/ui/spinner";
import { ThemeToggle } from "../../components/ui/theme-toggle";
import { useAuth } from "../../lib/auth-context";
import { extractFieldErrors, friendlyErrorMessage } from "../../lib/error-helpers";

export default function LoginPage() {
  const { user, isLoading, isAuthenticated, login } = useAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const publicSettingsQuery = useQuery({
    queryKey: ["public", "settings"],
    queryFn: () => apiFetch<PublicPlatformSettings>("settings/public"),
  });

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      router.replace(user.shopId === null ? "/superadmin" : "/admin");
    }
  }, [isAuthenticated, isLoading, router, user]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const result = await login(identifier.trim(), password);
      router.replace(result.user.shopId === null ? "/superadmin" : "/admin");
    } catch (error) {
      setFieldErrors(extractFieldErrors(error));
      setErrorMessage(friendlyErrorMessage(error, "Unable to sign in."));
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[var(--surface-bg)] p-4">
        <Spinner label="Checking session..." />
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--surface-bg)] p-4">
      <div className="w-full max-w-md space-y-4">
        <Card className="space-y-6 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">Sign in to Chowk</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Use your email or phone number and password.
              </p>
            </div>
            <ThemeToggle />
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
            >
              {errorMessage}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email or phone"
              name="identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              error={fieldErrors.identifier}
              placeholder="superadmin@chowk.local"
            />
            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
            />
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          {publicSettingsQuery.data?.data.selfRegistrationEnabled ? (
            <div className="border-t border-[var(--border-subtle)] pt-4 text-center">
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-ink)] hover:underline"
              >
                Create an account
              </Link>
            </div>
          ) : null}
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--text-secondary)] hover:underline"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
