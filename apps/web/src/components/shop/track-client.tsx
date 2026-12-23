"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, Check, Phone, RotateCcw, Search } from "lucide-react";
import type { PublicTrackingResult } from "@chowk/shared";
import { ApiClientError, apiFetch } from "../../lib/api-client";
import { formatPrice, localized, telHref, whatsappHref } from "../../lib/shop-helpers";
import { Badge, type BadgeVariant } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { WhatsAppIcon } from "./shared/brand-icons";

interface FriendlyStatus {
  label: string;
  variant: BadgeVariant;
}

function getFriendlyStatus(job: PublicTrackingResult, lang: string): FriendlyStatus {
  const isNe = lang === "ne";
  if (job.status === "CANCELLED") {
    return { label: isNe ? "रद्द गरियो" : "Cancelled", variant: "danger" };
  }
  if (job.status === "COMPLETED") {
    return { label: isNe ? "सम्पन्न भयो" : "Completed", variant: "success" };
  }
  if (job.currentStep === "ready") {
    return { label: isNe ? "लिनको लागि तयार" : "Ready for pickup", variant: "success" };
  }
  if (job.currentStep === "in_progress") {
    return { label: isNe ? "काम हुँदैछ" : "In progress", variant: "warning" };
  }
  const activeStep = job.steps.find((step) => step.key === job.currentStep);
  if (activeStep) {
    return { label: localized(activeStep.name, lang), variant: "info" };
  }
  return { label: isNe ? "प्राप्त भयो" : "Received", variant: "info" };
}

function getNextStepLine(job: PublicTrackingResult, lang: string): string {
  const isNe = lang === "ne";
  if (job.status === "CANCELLED") {
    return isNe
      ? "यो सेवा रद्द गरिएको छ। थप जानकारीका लागि पसलमा सम्पर्क गर्नुहोस्।"
      : "This service was cancelled. Contact the shop for details.";
  }
  if (job.status === "COMPLETED") {
    return isNe ? "सेवा सम्पन्न भयो। आउनुभएकोमा धन्यवाद!" : "Service complete. Thank you for visiting!";
  }
  const currentIndex = job.steps.findIndex((step) => step.key === job.currentStep);
  const nextStep =
    currentIndex >= 0
      ? job.steps[currentIndex + 1]
      : job.steps.find((step) => !step.done && step.key !== job.currentStep);

  if (job.currentStep === "ready") {
    return isNe
      ? "अर्को चरण: सवारी लिन पसलमा आउनुहोस् वा फोन गर्नुहोस्।"
      : "Next step: Visit the shop or call to pick up.";
  }
  if (nextStep) {
    const stepName = localized(nextStep.name, lang);
    return isNe ? `अर्को चरण: ${stepName}` : `Next step: ${stepName}`;
  }
  return isNe
    ? "अर्को चरण: सेवा पूरा भएपछि हामी तपाईंलाई जानकारी दिनेछौँ।"
    : "Next step: We will update you as soon as the next step finishes.";
}

function TrackingResultSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading tracking status"
      className="space-y-4 rounded-2xl border border-border bg-background p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24 rounded-full" />
          <Skeleton className="h-6 w-48 rounded-lg" />
        </div>
        <Skeleton className="h-7 w-28 rounded-full" />
      </div>
      <div className="space-y-3 pt-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-6 w-6 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-40 rounded" />
          </div>
        ))}
      </div>
      <Skeleton className="h-10 w-full rounded-[10px]" />
    </div>
  );
}

export function TrackClient({
  slug,
  lang,
  initialQuery,
  phone,
  whatsapp,
}: {
  slug: string;
  lang: string;
  initialQuery?: string;
  phone?: string;
  whatsapp?: string;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PublicTrackingResult[] | null>(null);
  const [errorState, setErrorState] = useState<{
    kind: "not_found" | "network";
    message: string;
  } | null>(null);
  const lastSearchRef = useRef<string>("");

  const phoneLink = telHref(phone);
  const waLink = whatsappHref(whatsapp);

  const runLookup = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;
      lastSearchRef.current = trimmed;
      setLoading(true);
      setErrorState(null);
      setResults(null);
      try {
        const isCode = /^[a-z]{2,5}-\d+/i.test(trimmed);
        const param = isCode
          ? `trackingNo=${encodeURIComponent(trimmed.toUpperCase())}`
          : `phone=${encodeURIComponent(trimmed)}`;
        const res = await apiFetch<PublicTrackingResult[]>(
          `public/shops/${encodeURIComponent(slug)}/track?${param}`,
        );
        if (!res.data || res.data.length === 0) {
          setErrorState({
            kind: "not_found",
            message:
              lang === "ne"
                ? "त्यो ट्र्याकिङ कोड वा मोबाइल नम्बरको सेवा विवरण फेला परेन। कृपया जाँच गरी पुनः प्रयास गर्नुहोस्।"
                : "No service record found for that tracking code or phone number. Please check and try again.",
          });
        } else {
          setResults(res.data);
        }
      } catch (err) {
        if (
          err instanceof ApiClientError &&
          (err.code === "TRACKING_NOT_FOUND" || err.status === 404)
        ) {
          setErrorState({
            kind: "not_found",
            message:
              lang === "ne"
                ? "त्यो ट्र्याकिङ कोड वा मोबाइल नम्बरको सेवा विवरण फेला परेन। कृपया जाँच गरी पुनः प्रयास गर्नुहोस्।"
                : "No service record found for that tracking code or phone number. Please check and try again.",
          });
        } else {
          setErrorState({
            kind: "network",
            message:
              lang === "ne"
                ? "अहिले जडान हुन सकेन। कृपया इन्टरनेट जाँच गरी पुनः प्रयास गर्नुहोस्।"
                : "Could not connect right now. Please check your internet and try again.",
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [lang, slug],
  );

  useEffect(() => {
    if (initialQuery?.trim()) {
      void runLookup(initialQuery);
    }
  }, [initialQuery, runLookup]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runLookup(query);
  };

  const handleRetry = () => {
    const target = query.trim() || lastSearchRef.current;
    if (target) void runLookup(target);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label={lang === "ne" ? "मोबाइल वा ट्र्याकिङ नम्बर" : "Mobile or tracking number"}
          required
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            lang === "ne" ? "उदाहरण: 9841000001 वा SPE-100001" : "e.g. 9841000001 or SPE-100001"
          }
        />
        <Button type="submit" disabled={loading} className="min-h-11 w-full gap-2 rounded-full">
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>
            {loading
              ? lang === "ne"
                ? "खोजिँदैछ..."
                : "Checking..."
              : lang === "ne"
                ? "स्थिति जाँच गर्नुहोस्"
                : "Check status"}
          </span>
        </Button>
      </form>

      {loading ? <TrackingResultSkeleton /> : null}

      {errorState ? (
        <div
          role="alert"
          className="space-y-3 rounded-2xl border border-border bg-muted/50 p-4 text-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                errorState.kind === "network" ? "text-destructive" : "text-primary-text"
              }`}
              aria-hidden="true"
            />
            <p className="font-medium leading-relaxed text-foreground">{errorState.message}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={handleRetry}
            className="min-h-11 gap-2 rounded-full"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{lang === "ne" ? "पुनः प्रयास गर्नुहोस्" : "Try again"}</span>
          </Button>
        </div>
      ) : null}

      {results ? (
        <div className="space-y-4">
          {results.map((job) => {
            const friendly = getFriendlyStatus(job, lang);
            const nextStepLine = getNextStepLine(job, lang);
            return (
              <div
                key={job.trackingNo}
                className="space-y-4 rounded-2xl border border-border bg-background p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {job.trackingNo}
                    </p>
                    <h2 className="text-lg font-semibold leading-snug text-foreground">
                      {job.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={friendly.variant}>{friendly.label}</Badge>
                    {phoneLink ? (
                      <a
                        href={phoneLink}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        <span>{lang === "ne" ? "फोन" : "Call"}</span>
                      </a>
                    ) : null}
                    {waLink ? (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        <span>WhatsApp</span>
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-[10px] bg-accent-surface px-3.5 py-2.5 text-sm font-medium text-primary-text">
                  {nextStepLine}
                </div>

                <ol
                  className="space-y-3"
                  aria-label={lang === "ne" ? "सेवा प्रगति" : "Service progress"}
                >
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
                          {step.done ? (
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          ) : isActive ? (
                            "●"
                          ) : (
                            ""
                          )}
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
                      {job.billNote ? (
                        <p className="text-muted-foreground">{job.billNote}</p>
                      ) : null}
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
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
