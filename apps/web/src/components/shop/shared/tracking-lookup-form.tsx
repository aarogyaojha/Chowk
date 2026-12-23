"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Phone, Search } from "lucide-react";
import type { PublicShopLocation } from "@chowk/shared";
import { mapHref, telHref } from "../../../lib/shop-helpers";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";

export function TrackingLookupForm({
  slug,
  lang,
  phone,
  location,
}: {
  slug: string;
  lang: string;
  phone?: string;
  location?: PublicShopLocation;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const phoneLink = telHref(phone);
  const locationLink = mapHref(location);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push(`/${slug}/track?lang=${lang}`);
      return;
    }
    router.push(`/${slug}/track?q=${encodeURIComponent(trimmed)}&lang=${lang}`);
  };

  return (
    <div className="space-y-3 pt-1">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <div className="min-w-0 flex-1">
          <Input
            aria-label={lang === "ne" ? "कोड वा फोन नम्बर" : "Tracking code or phone number"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === "ne" ? "कोड वा फोन (उदा. SPE-100001)" : "Code or phone (e.g. SPE-100001)"
            }
          />
        </div>
        <Button type="submit" className="min-h-11 shrink-0 gap-2 rounded-full px-6">
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>{lang === "ne" ? "ट्र्याक गर्नुहोस्" : "Track"}</span>
        </Button>
      </form>

      {phoneLink || locationLink ? (
        <div className="flex flex-wrap gap-2">
          {phoneLink ? (
            <a
              href={phoneLink}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Phone className="h-4 w-4 text-primary-text" aria-hidden="true" />
              <span>{lang === "ne" ? "फोन गर्नुहोस्" : "Call"}</span>
            </a>
          ) : null}
          {locationLink ? (
            <a
              href={locationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <MapPin className="h-4 w-4 text-primary-text" aria-hidden="true" />
              <span>{lang === "ne" ? "ठेगाना" : "Directions"}</span>
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
