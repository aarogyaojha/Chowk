"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search, X } from "lucide-react";
import type { PublicCatalog, PublicShop } from "@chowk/shared";
import { Container } from "../../ui/container";
import { Input } from "../../ui/input";
import { groupItemsByCategory, localized } from "../../../lib/shop-helpers";
import { GeneralStoreItemCard } from "./item-card";

export function GeneralStoreCatalogView({
  shop,
  catalog,
  lang,
}: {
  shop: PublicShop;
  catalog: PublicCatalog;
  lang: string;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    if (!needle) return catalog.items;
    return catalog.items.filter((item) => {
      const haystacks = [item.name.en, item.name.ne, item.unit?.en, item.unit?.ne, ...item.tags];
      return haystacks.some((val) => val?.toLowerCase().includes(needle));
    });
  }, [catalog.items, needle]);

  const groups = useMemo(
    () => groupItemsByCategory(catalog.categories, filteredItems),
    [catalog.categories, filteredItems],
  );

  const groupIds = useMemo(
    () => groups.map((g) => (g.category ? `cat-${g.category.id}` : "cat-other")),
    [groups],
  );

  const [activeId, setActiveId] = useState<string>(groupIds[0] ?? "");

  useEffect(() => {
    if (groupIds.length === 0) {
      setActiveId("");
      return;
    }
    if (!groupIds.includes(activeId)) {
      setActiveId(groupIds[0]);
    }
  }, [groupIds, activeId]);

  useEffect(() => {
    if (groupIds.length === 0 || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -65% 0px", threshold: 0 },
    );

    for (const id of groupIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [groupIds]);

  return (
    <>
      <div className="border-b border-border bg-card py-4">
        <Container className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
              {lang === "ne" ? "सामानहरू" : "Items"}
            </h1>
            <Link
              href={`/${shop.slug}?lang=${lang}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{lang === "ne" ? "पसलमा फर्कनुहोस्" : "Back to shop"}</span>
            </Link>
          </div>

          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label={lang === "ne" ? "सामान खोज्नुहोस्" : "Search items"}
              placeholder={
                lang === "ne" ? "चामल, दाल, साबुन खोज्नुहोस्..." : "Search rice, lentils, soap..."
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-11"
            />
            {query ? (
              <button
                type="button"
                aria-label={lang === "ne" ? "खोजी हटाउनुहोस्" : "Clear search"}
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-1 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </Container>
      </div>

      {groups.length > 0 ? (
        <>
          <nav
            aria-label={lang === "ne" ? "श्रेणीहरू" : "Categories"}
            className="sticky top-0 z-10 border-b border-border bg-card"
          >
            <Container className="py-2">
              <div className="flex gap-2 overflow-x-auto pb-1">
                {groups.map((group) => {
                  const id = group.category ? `cat-${group.category.id}` : "cat-other";
                  const label = group.category
                    ? localized(group.category.name, lang)
                    : lang === "ne"
                      ? "अन्य"
                      : "Other";
                  const isActive = activeId === id;
                  return (
                    <a
                      key={id}
                      href={`#${id}`}
                      onClick={() => setActiveId(id)}
                      aria-current={isActive ? "true" : undefined}
                      className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:border-primary hover:bg-accent-surface hover:text-primary-text"
                      }`}
                    >
                      {label}
                    </a>
                  );
                })}
              </div>
            </Container>
          </nav>

          {groups.map((group) => {
            const id = group.category ? `cat-${group.category.id}` : "cat-other";
            const label = group.category
              ? localized(group.category.name, lang)
              : lang === "ne"
                ? "अन्य"
                : "Other";
            return (
              <section key={id} id={id} className="scroll-mt-20 py-4 sm:py-5">
                <Container className="space-y-3">
                  <h2 className="text-lg font-semibold text-foreground sm:text-xl">{label}</h2>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                    {group.items.map((item) => (
                      <GeneralStoreItemCard key={item.id} item={item} lang={lang} />
                    ))}
                  </div>
                </Container>
              </section>
            );
          })}
        </>
      ) : (
        <section className="py-8">
          <Container>
            <div className="rounded-2xl border border-border bg-card p-6 text-center">
              <p className="text-base font-medium text-muted-foreground">
                {needle
                  ? lang === "ne"
                    ? "कुनै मिल्दो सामान भेटिएन।"
                    : "No matching items found."
                  : lang === "ne"
                    ? "अहिले कुनै सामग्री उपलब्ध छैन।"
                    : "No items are listed yet."}
              </p>
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
