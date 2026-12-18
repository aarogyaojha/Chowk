"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TrackingStatus, type TrackingJobDto, type TrackingWorkflowDto } from "@chowk/shared";
import { useAuth } from "../../lib/auth-context";
import { extractFieldErrors, friendlyErrorMessage } from "../../lib/error-helpers";
import { formatPrice } from "../../lib/shop-helpers";
import { Badge, type BadgeVariant } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { ConfirmDialog, Dialog } from "../ui/dialog";
import { EmptyState } from "../ui/empty-state";
import { Input } from "../ui/input";
import { Pagination } from "../ui/pagination";
import { Select } from "../ui/select";
import { Spinner } from "../ui/spinner";
import { Table } from "../ui/table";
import { Textarea } from "../ui/textarea";
import { useToast } from "../ui/toast";

const STATUS_BADGE: Record<`${TrackingStatus}`, BadgeVariant> = {
  OPEN: "info",
  COMPLETED: "success",
  CANCELLED: "danger",
};

export function TrackingManager({ shopId, shopSlug }: { shopId: string; shopSlug?: string }) {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const canCreate = hasPermission("tracking:create");
  const canUpdate = hasPermission("tracking:update");
  const canDelete = hasPermission("tracking:delete");

  const [statusFilter, setStatusFilter] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [cPhone, setCPhone] = useState("");
  const [cName, setCName] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cErrors, setCErrors] = useState<Record<string, string>>({});

  const [selectedJob, setSelectedJob] = useState<TrackingJobDto | null>(null);
  const [stepPick, setStepPick] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [billNoteInput, setBillNoteInput] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TrackingJobDto | null>(null);

  const workflowQuery = useQuery({
    queryKey: ["tracking", shopId, "workflow"],
    queryFn: () => authedFetch<TrackingWorkflowDto>(`shops/${shopId}/tracking/workflow`),
  });

  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (statusFilter) params.set("status", statusFilter);
  if (q.trim()) params.set("q", q.trim());

  const jobsQuery = useQuery({
    queryKey: ["tracking", shopId, "jobs", statusFilter, q, page],
    queryFn: () =>
      authedFetch<{
        items: TrackingJobDto[];
        meta: { page: number; limit: number; total: number; totalPages: number };
      }>(`shops/${shopId}/tracking/jobs?${params.toString()}`),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["tracking", shopId] });
  };

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      authedFetch<TrackingJobDto>(`shops/${shopId}/tracking/jobs`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: (res) => {
      setCreateOpen(false);
      setCPhone("");
      setCName("");
      setCTitle("");
      invalidate();
      showToast(`Job ${res.data.trackingNo} created.`, "success");
    },
    onError: (err) => {
      setCErrors(extractFieldErrors(err));
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const advanceMutation = useMutation({
    mutationFn: ({ id, step }: { id: string; step?: string }) =>
      authedFetch<TrackingJobDto>(`shops/${shopId}/tracking/jobs/${id}/advance`, {
        method: "POST",
        body: JSON.stringify(step ? { step } : {}),
      }),
    onSuccess: (res) => {
      setSelectedJob(res.data);
      setStepPick(res.data.currentStep);
      invalidate();
      showToast("Job advanced.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const patchMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      authedFetch<TrackingJobDto>(`shops/${shopId}/tracking/jobs/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    onSuccess: (res) => {
      setSelectedJob(res.data);
      invalidate();
      showToast("Job updated.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      authedFetch(`shops/${shopId}/tracking/jobs/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setDeleteTarget(null);
      setSelectedJob(null);
      invalidate();
      showToast("Job deleted.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const openJobDrawer = (job: TrackingJobDto) => {
    setSelectedJob(job);
    setStepPick(job.currentStep);
    setPriceInput(job.price !== undefined ? String(job.price) : "");
    setBillNoteInput(job.billNote ?? "");
  };

  const copyText = async (text: string, label: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(text);
    showToast(`${label} copied.`, "success");
  };

  const steps = workflowQuery.data?.data.steps ?? [];
  const jobs = jobsQuery.data?.data?.items ?? [];
  const meta = jobsQuery.data?.data?.meta ?? jobsQuery.data?.meta;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    setCErrors({});
    createMutation.mutate({
      customerPhone: cPhone.trim(),
      ...(cName.trim() ? { customerName: cName.trim() } : {}),
      title: cTitle.trim(),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Service Jobs</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Create jobs, advance workflow steps, and record final pricing.
          </p>
        </div>
        {canCreate ? <Button onClick={() => setCreateOpen(true)}>New job</Button> : null}
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Search"
            placeholder="Tracking no, phone, or customer name"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All statuses" },
              ...Object.values(TrackingStatus).map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>
      </Card>

      {jobsQuery.isLoading ? (
        <Spinner label="Loading jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState title="No jobs found" description="Create a new job or adjust your filters." />
      ) : (
        <>
          <Table>
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-xs font-semibold uppercase text-[var(--text-secondary)]">
                <th className="px-4 py-3">Tracking No</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Step</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {jobs.map((job) => {
                const stepName =
                  steps.find((s) => s.key === job.currentStep)?.name.en ?? job.currentStep;
                return (
                  <tr key={job._id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold">{job.trackingNo}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{job.title}</p>
                      {job.price !== undefined ? (
                        <p className="text-xs text-[var(--text-secondary)]">
                          {formatPrice(job.price)}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium">{job.customerName || "—"}</p>
                      <p className="text-[var(--text-secondary)]">{job.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{stepName}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_BADGE[job.status]}>{job.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="secondary" onClick={() => openJobDrawer(job)}>
                        Manage
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          {meta ? (
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          ) : null}
        </>
      )}

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="New tracking job">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Customer phone"
            required
            value={cPhone}
            onChange={(e) => setCPhone(e.target.value)}
            error={cErrors.customerPhone}
            placeholder="9841000001"
          />
          <Input
            label="Customer name (optional)"
            value={cName}
            onChange={(e) => setCName(e.target.value)}
            error={cErrors.customerName}
          />
          <Input
            label="Service title"
            required
            value={cTitle}
            onChange={(e) => setCTitle(e.target.value)}
            error={cErrors.title}
            placeholder="e.g. Bajaj Pulsar service"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : "Create job"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        title={selectedJob ? `${selectedJob.trackingNo} · ${selectedJob.title}` : "Job"}
      >
        {selectedJob ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={STATUS_BADGE[selectedJob.status]}>{selectedJob.status}</Badge>
              <Button
                variant="secondary"
                onClick={() => copyText(selectedJob.trackingNo, "Tracking number")}
              >
                Copy code
              </Button>
              {shopSlug && typeof window !== "undefined" ? (
                <Button
                  variant="secondary"
                  onClick={() =>
                    copyText(`${window.location.origin}/${shopSlug}/track`, "Public tracking link")
                  }
                >
                  Copy tracking link
                </Button>
              ) : null}
            </div>

            <ol className="space-y-2 rounded-xl border border-[var(--border-subtle)] p-3">
              {steps.map((step, idx) => {
                const currentIdx = steps.findIndex((s) => s.key === selectedJob.currentStep);
                const done =
                  selectedJob.status === "COMPLETED" || (currentIdx >= 0 && idx < currentIdx);
                const active =
                  step.key === selectedJob.currentStep && selectedJob.status === "OPEN";
                return (
                  <li key={step.key} className="flex items-center gap-2.5 text-sm">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? "bg-green-700 text-white"
                          : active
                            ? "bg-[var(--accent)] text-white"
                            : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-transparent"
                      }`}
                    >
                      {done ? "✓" : active ? "●" : ""}
                    </span>
                    <span
                      className={done || active ? "font-semibold" : "text-[var(--text-secondary)]"}
                    >
                      {step.name.en}
                    </span>
                  </li>
                );
              })}
            </ol>

            {canUpdate && selectedJob.status === "OPEN" ? (
              <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] p-3">
                <Button
                  className="w-full"
                  disabled={advanceMutation.isPending}
                  onClick={() => advanceMutation.mutate({ id: selectedJob._id })}
                >
                  {advanceMutation.isPending ? "Advancing..." : "Advance to next step"}
                </Button>

                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <Select
                      label="Jump to step"
                      value={stepPick}
                      onChange={(e) => setStepPick(e.target.value)}
                      options={steps.map((s) => ({ value: s.key, label: s.name.en }))}
                    />
                  </div>
                  <Button
                    variant="secondary"
                    disabled={advanceMutation.isPending}
                    onClick={() => advanceMutation.mutate({ id: selectedJob._id, step: stepPick })}
                  >
                    Set step
                  </Button>
                </div>
              </div>
            ) : null}

            {canUpdate ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  patchMutation.mutate({
                    id: selectedJob._id,
                    body: {
                      ...(priceInput.trim() ? { price: Number(priceInput) } : {}),
                      billNote: billNoteInput.trim(),
                    },
                  });
                }}
                className="space-y-3"
              >
                <Input
                  label="Price (Rs.)"
                  type="number"
                  min="0"
                  step="0.01"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                />
                <Textarea
                  label="Bill note"
                  value={billNoteInput}
                  onChange={(e) => setBillNoteInput(e.target.value)}
                />
                <div className="flex flex-wrap justify-between gap-2">
                  <div className="flex gap-2">
                    {selectedJob.status === "OPEN" ? (
                      <Button
                        variant="secondary"
                        disabled={patchMutation.isPending}
                        onClick={() =>
                          patchMutation.mutate({
                            id: selectedJob._id,
                            body: { status: "CANCELLED" },
                          })
                        }
                      >
                        Cancel job
                      </Button>
                    ) : null}
                    {canDelete ? (
                      <Button variant="danger" onClick={() => setDeleteTarget(selectedJob)}>
                        Delete
                      </Button>
                    ) : null}
                  </div>
                  <Button type="submit" disabled={patchMutation.isPending}>
                    Save billing
                  </Button>
                </div>
              </form>
            ) : null}
          </div>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget._id)}
        title="Delete tracking job"
        description={`Delete job ${deleteTarget?.trackingNo}?`}
        confirmLabel="Delete"
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
