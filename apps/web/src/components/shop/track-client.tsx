"use client";

import { useState, type FormEvent } from "react";
import type { PublicTrackingResult, TrackingStatus } from "@chowk/shared";
import { apiFetch } from "../../lib/api-client";
import { friendlyErrorMessage } from "../../lib/error-helpers";
import { formatPrice, localized } from "../../lib/shop-helpers";
import { Badge, type BadgeVariant } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";

const STATUS_BADGE: Record<`${TrackingStatus}`, BadgeVariant> = {
  OPEN: "info",
  COMPLETED: "success",
  CANCELLED: "danger",
};

export function TrackClient({ slug, lang }: { slug: string; lang: string }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PublicTrackingResult[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setLoading(true);
    setErrorMessage(null);
    setResults(null);
    try {
      const isCode = /^[a-z]{2,5}-\d+/i.test(trimmed);
      const param = isCode
        ? `trackingNo=${encodeURIComponent(trimmed.toUpperCase())}`
        : `phone=${encodeURIComponent(trimmed)}`;
      const res = await apiFetch<PublicTrackingResult[]>(
        `public/shops/${encodeURIComponent(slug)}/track?${param}`,
      );
      setResults(res.data);
    } catch (err) {
      setErrorMessage(
        friendlyErrorMessage(
          err,
          lang === "ne" ? "सेवा विवरण फेला परेन।" : "No matching service record found.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={lang === "ne" ? "मोबाइल वा ट्र्याकिङ नम्बर" : "Mobile or tracking number"}
          required
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            lang === "ne" ? "उदाहरण: 9841000001 वा SPE-100001" : "e.g. 9841000001 or SPE-100001"
          }
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading
            ? lang === "ne"
              ? "खोजिँदैछ..."
              : "Checking..."
            : lang === "ne"
              ? "स्थिति जाँच गर्नुहोस्"
              : "Check status"}
        </Button>
      </form>

      {loading ? <Spinner label={lang === "ne" ? "लोड हुँदैछ..." : "Searching..."} /> : null}

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-transparent bg-[var(--status-progress-bg)] px-4 py-3 text-sm font-medium text-[var(--status-progress-fg)]"
        >
          {errorMessage}
        </div>
      ) : null}

      {results ? (
        <div className="space-y-4">
          {results.map((job) => (
            <div
              key={job.trackingNo}
              className="space-y-4 rounded-xl border border-border bg-background p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {job.trackingNo}
                  </p>
                  <h2 className="text-lg font-bold text-foreground">{job.title}</h2>
                </div>
                <Badge variant={STATUS_BADGE[job.status]}>{job.status}</Badge>
              </div>

              <ol className="space-y-3" aria-label="Service progress">
                {job.steps.map((step) => {
                  const isActive = step.key === job.currentStep && job.status === "OPEN";
                  return (
                    <li key={step.key} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          step.done
                            ? "bg-success text-white"
                            : isActive
                              ? "bg-primary text-primary-foreground ring-4 ring-accent-surface"
                              : "border-2 border-border bg-card text-transparent"
                        }`}
                      >
                        {step.done ? "✓" : isActive ? "●" : ""}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm ${
                            step.done || isActive
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {localized(step.name, lang)}
                        </p>
                        {step.completedAt ? (
                          <p className="text-xs text-muted-foreground">
                            {new Date(step.completedAt).toLocaleString()}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="border-t border-border pt-3 text-sm">
                {job.status === "COMPLETED" ? (
                  <div className="space-y-1">
                    {job.price !== undefined ? (
                      <p className="font-semibold text-foreground">
                        {lang === "ne" ? "मूल्य:" : "Price:"} {formatPrice(job.price)}
                      </p>
                    ) : null}
                    {job.billNote ? <p className="text-muted-foreground">{job.billNote}</p> : null}
                  </div>
                ) : (
                  <p className="text-xs font-medium text-muted-foreground">
                    {lang === "ne"
                      ? "सेवा पूरा भएपछि मात्र मूल्य र बिल देखिनेछ।"
                      : "Price and bill appear once your service is complete."}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
