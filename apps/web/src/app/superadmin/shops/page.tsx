"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BUSINESS_TYPES, ShopStatus, TemplateType } from "@chowk/shared";
import { Badge, type BadgeVariant } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { EmptyState } from "../../../components/ui/empty-state";
import { Input } from "../../../components/ui/input";
import { Pagination } from "../../../components/ui/pagination";
import { Select } from "../../../components/ui/select";
import { Spinner } from "../../../components/ui/spinner";
import { Table } from "../../../components/ui/table";
import type { ShopRecord } from "../../../lib/admin-types";
import { useAuth } from "../../../lib/auth-context";

const STATUS_BADGE: Record<`${ShopStatus}`, BadgeVariant> = {
  ACTIVE: "success",
  DRAFT: "warning",
  SUSPENDED: "danger",
};

export default function SuperadminShopsPage() {
  const { authedFetch, hasPermission } = useAuth();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [templateType, setTemplateType] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [page, setPage] = useState(1);

  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (q.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);
  if (templateType) params.set("templateType", templateType);
  if (businessType) params.set("businessType", businessType);

  const shopsQuery = useQuery({
    queryKey: ["superadmin", "shops", q, status, templateType, businessType, page],
    enabled: hasPermission("shops:read"),
    queryFn: () => authedFetch<ShopRecord[]>(`shops?${params.toString()}`),
  });

  const shops = shopsQuery.data?.data ?? [];
  const meta = shopsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Shops</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Search, filter, and manage all shops.
          </p>
        </div>
        {hasPermission("shops:create") ? (
          <Link href="/superadmin/shops/new">
            <Button>New shop</Button>
          </Link>
        ) : null}
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Search"
            placeholder="Name or slug"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All statuses" },
              ...Object.values(ShopStatus).map((s) => ({ value: s, label: s })),
            ]}
          />
          <Select
            label="Template"
            value={templateType}
            onChange={(e) => {
              setTemplateType(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All templates" },
              ...Object.values(TemplateType).map((t) => ({ value: t, label: t })),
            ]}
          />
          <Select
            label="Business type"
            value={businessType}
            onChange={(e) => {
              setBusinessType(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All business types" },
              ...BUSINESS_TYPES.map((b) => ({ value: b, label: b })),
            ]}
          />
        </div>
      </Card>

      {shopsQuery.isLoading ? (
        <Spinner label="Loading shops..." />
      ) : shops.length === 0 ? (
        <EmptyState
          title="No shops found"
          description="Try adjusting your filters or create a new shop."
        />
      ) : (
        <>
          <Table>
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                <th className="px-4 py-3">Shop</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {shops.map((shop) => (
                <tr key={shop._id} className="hover:bg-[var(--surface-muted)]/50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[var(--text-primary)]">{shop.name.en}</p>
                    <p className="text-xs text-[var(--text-secondary)]">/{shop.slug}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">{shop.templateType}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {(shop.businessTypes?.length ? shop.businessTypes : [shop.businessType]).join(
                      ", ",
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_BADGE[shop.status]}>{shop.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <a
                        href={`/${shop.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
                      >
                        View site
                      </a>
                      <Link href={`/superadmin/shops/${shop._id}`}>
                        <Button variant="secondary" className="text-xs">
                          Manage
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          {meta ? (
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          ) : null}
        </>
      )}
    </div>
  );
}
