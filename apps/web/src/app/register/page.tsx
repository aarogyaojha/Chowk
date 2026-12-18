"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import type { PublicPlatformSettings } from "@chowk/shared";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Spinner } from "../../components/ui/spinner";
import { ThemeToggle } from "../../components/ui/theme-toggle";
import { Textarea } from "../../components/ui/textarea";
import { apiFetch } from "../../lib/api-client";
import { extractFieldErrors, friendlyErrorMessage } from "../../lib/error-helpers";

export default function RegisterPage() {
  const settingsQuery = useQuery({
    queryKey: ["public", "settings"],
    queryFn: () => apiFetch<PublicPlatformSettings>("settings/public"),
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const settings = settingsQuery.data?.data;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const payload: Record<string, string> = {
        name: name.trim(),
        email: email.trim(),
        password,
      };
      if (settings?.phoneEnabled && phone.trim()) {
        payload.phone = phone.trim();
      }
      if (note.trim()) {
        payload.note = note.trim();
      }
      const res = await apiFetch<{ message: string }>("auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setSuccessMessage(res.data.message);
    } catch (error) {
      setFieldErrors(extractFieldErrors(error));
      setErrorMessage(friendlyErrorMessage(error, "Registration failed."));
    } finally {
      setSubmitting(false);
    }
  };

  if (settingsQuery.isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <Spinner label="Loading registration..." />
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-4">
        <Card className="space-y-6 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-foreground">Create an account</h1>
              <p className="text-sm text-muted-foreground">
                Submit your details for administrator approval.
              </p>
            </div>
            <ThemeToggle />
          </div>

          {!settings?.selfRegistrationEnabled ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-2xl border border-transparent bg-[var(--status-progress-bg)] px-4 py-3 text-sm font-medium text-[var(--status-progress-fg)]"
              >
                Self-registration is currently disabled.
              </div>
              <Link href="/login">
                <Button variant="secondary" className="w-full">
                  Back to sign in
                </Button>
              </Link>
            </div>
          ) : successMessage ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-2xl border border-transparent bg-[var(--status-ready-bg)] px-4 py-3 text-sm font-medium text-[var(--status-ready-fg)]"
              >
                {successMessage}
              </div>
              <Link href="/login">
                <Button variant="secondary" className="w-full">
                  Return to sign in
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-destructive/30 bg-card px-4 py-3 text-sm font-medium text-destructive"
                >
                  {errorMessage}
                </div>
              ) : null}

              <Input
                label="Full name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={fieldErrors.name}
              />
              <Input
                label="Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors.email}
              />
              {settings.phoneEnabled ? (
                <Input
                  label="Phone (optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  error={fieldErrors.phone}
                  placeholder="+977 9800000000"
                />
              ) : null}
              <Input
                label="Password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
                hint="Minimum 8 characters."
              />
              <Textarea
                label="Note (optional)"
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                error={fieldErrors.note}
                placeholder="Shop name or context for the administrator"
              />
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Submitting..." : "Register"}
              </Button>
            </form>
          )}
        </Card>

        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:underline"
          >
            Already have an account? Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
