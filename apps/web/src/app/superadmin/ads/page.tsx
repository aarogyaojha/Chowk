"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BUSINESS_TYPES, type AdDto, type BusinessType } from "@chowk/shared";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { ConfirmDialog, Dialog } from "../../../components/ui/dialog";
import { EmptyState } from "../../../components/ui/empty-state";
import { Input } from "../../../components/ui/input";
import { Pagination } from "../../../components/ui/pagination";
import { Select } from "../../../components/ui/select";
import { Spinner } from "../../../components/ui/spinner";
import { Switch } from "../../../components/ui/switch";
import { Table } from "../../../components/ui/table";
import { useToast } from "../../../components/ui/toast";
import { useAuth } from "../../../lib/auth-context";
import { extractFieldErrors, friendlyErrorMessage } from "../../../lib/error-helpers";

interface AdFormState {
  _id?: string;
  titleEn: string;
  titleNe: string;
  imageUrl: string;
  linkUrl: string;
  advertiserBusinessType: BusinessType;
  active: boolean;
  startsAt: string;
  endsAt: string;
}

const EMPTY_AD: AdFormState = {
  titleEn: "",
  titleNe: "",
  imageUrl: "",
  linkUrl: "",
  advertiserBusinessType: "OTHER",
  active: true,
  startsAt: "",
  endsAt: "",
};

function toDateInput(iso?: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function SuperadminAdsPage() {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const canCreate = hasPermission("ads:create");
  const canUpdate = hasPermission("ads:update");
  const canDelete = hasPermission("ads:delete");

  const [activeFilter, setActiveFilter] = useState("");
  const [businessFilter, setBusinessFilter] = useState("");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<AdFormState>(EMPTY_AD);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<AdDto | null>(null);

  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (activeFilter) params.set("active", activeFilter);
  if (businessFilter) params.set("businessType", businessFilter);

  const adsQuery = useQuery({
    queryKey: ["superadmin", "ads", activeFilter, businessFilter, page],
    enabled: hasPermission("ads:read"),
    queryFn: () =>
      authedFetch<{
        items: AdDto[];
        meta: { page: number; limit: number; total: number; totalPages: number };
      }>(`ads?${params.toString()}`),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: { id?: string; body: Record<string, unknown> }) =>
      payload.id
        ? authedFetch<AdDto>(`ads/${payload.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload.body),
          })
        : authedFetch<AdDto>("ads", {
            method: "POST",
            body: JSON.stringify(payload.body),
          }),
    onSuccess: () => {
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["superadmin", "ads"] });
      showToast("Ad saved.", "success");
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => authedFetch(`ads/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["superadmin", "ads"] });
      showToast("Ad deleted.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const openCreate = () => {
    setFieldErrors({});
    setForm(EMPTY_AD);
    setDialogOpen(true);
  };

  const openEdit = (ad: AdDto) => {
    setFieldErrors({});
    setForm({
      _id: ad._id,
      titleEn: ad.title.en ?? "",
      titleNe: ad.title.ne ?? "",
      imageUrl: ad.imageUrl,
      linkUrl: ad.linkUrl,
      advertiserBusinessType: ad.advertiserBusinessType,
      active: ad.active,
      startsAt: toDateInput(ad.startsAt),
      endsAt: toDateInput(ad.endsAt),
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    const title: Record<string, string> = { en: form.titleEn.trim() };
    if (form.titleNe.trim()) title.ne = form.titleNe.trim();

    saveMutation.mutate({
      id: form._id,
      body: {
        title,
        imageUrl: form.imageUrl.trim(),
        linkUrl: form.linkUrl.trim(),
        advertiserBusinessType: form.advertiserBusinessType,
        active: form.active,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
      },
    });
  };

  const ads = adsQuery.data?.data?.items ?? [];
  const meta = adsQuery.data?.data?.meta ?? adsQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Ads</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Cross-promoted ads shown on shops of different business types.
          </p>
        </div>
        {canCreate ? <Button onClick={openCreate}>New ad</Button> : null}
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            label="Status"
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All" },
              { value: "true", label: "Active" },
              { value: "false", label: "Inactive" },
            ]}
          />
          <Select
            label="Advertiser business type"
            value={businessFilter}
            onChange={(e) => {
              setBusinessFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All business types" },
              ...BUSINESS_TYPES.map((b) => ({ value: b, label: b })),
            ]}
          />
        </div>
      </Card>

      {adsQuery.isLoading ? (
        <Spinner label="Loading ads..." />
      ) : ads.length === 0 ? (
        <EmptyState title="No ads found" description="Create an ad or adjust your filters." />
      ) : (
        <>
          <Table>
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-xs font-semibold uppercase text-[var(--text-secondary)]">
                <th className="px-4 py-3">Ad</th>
                <th className="px-4 py-3">Business type</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {ads.map((ad) => (
                <tr key={ad._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={ad.imageUrl}
                        alt={ad.title.en}
                        className="h-10 w-16 shrink-0 rounded object-cover"
                      />
                      <div>
                        <p className="font-semibold">{ad.title.en}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{ad.linkUrl}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {ad.advertiserBusinessType}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                    {ad.startsAt || ad.endsAt
                      ? `${toDateInput(ad.startsAt) || "Now"} → ${toDateInput(ad.endsAt) || "Open"}`
                      : "Always"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={ad.active ? "success" : "neutral"}>
                      {ad.active ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {canUpdate ? (
                        <Button variant="secondary" onClick={() => openEdit(ad)}>
                          Edit
                        </Button>
                      ) : null}
                      {canDelete ? (
                        <Button variant="danger" onClick={() => setDeleteTarget(ad)}>
                          Delete
                        </Button>
                      ) : null}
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

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={form._id ? "Edit ad" : "New ad"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Title (English)"
              required
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
              error={fieldErrors["title.en"] ?? fieldErrors.title}
            />
            <Input
              label="Title (Nepali)"
              value={form.titleNe}
              onChange={(e) => setForm({ ...form, titleNe: e.target.value })}
            />
          </div>
          <Input
            label="Image URL"
            type="url"
            required
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            error={fieldErrors.imageUrl}
          />
          {form.imageUrl ? (
            <div className="aspect-[16/10] w-48 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
              <img src={form.imageUrl} alt="Ad preview" className="h-full w-full object-cover" />
            </div>
          ) : null}
          <Input
            label="Link URL"
            type="url"
            required
            value={form.linkUrl}
            onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
            error={fieldErrors.linkUrl}
          />
          <Select
            label="Advertiser business type"
            value={form.advertiserBusinessType}
            onChange={(e) =>
              setForm({ ...form, advertiserBusinessType: e.target.value as BusinessType })
            }
            options={BUSINESS_TYPES.map((b) => ({ value: b, label: b }))}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Starts at (optional)"
              type="date"
              value={form.startsAt}
              onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
            />
            <Input
              label="Ends at (optional)"
              type="date"
              value={form.endsAt}
              onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
            />
          </div>
          <Switch
            checked={form.active}
            onChange={(active) => setForm({ ...form, active })}
            label="Active"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : "Save ad"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget._id)}
        title="Delete ad"
        description={`Delete "${deleteTarget?.title.en}"?`}
        confirmLabel="Delete"
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
