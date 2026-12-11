"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TRACKING_LIMITS, type TrackingStep, type TrackingWorkflowDto } from "@chowk/shared";
import { useAuth } from "../../lib/auth-context";
import { friendlyErrorMessage } from "../../lib/error-helpers";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Spinner } from "../ui/spinner";
import { useToast } from "../ui/toast";

function toStepKey(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 40) || "step"
  );
}

export function TrackingWorkflowEditor({ shopId }: { shopId: string }) {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const canUpdate = hasPermission("tracking:update");

  const workflowQuery = useQuery({
    queryKey: ["tracking", shopId, "workflow"],
    queryFn: () => authedFetch<TrackingWorkflowDto>(`shops/${shopId}/tracking/workflow`),
  });

  const [steps, setSteps] = useState<TrackingStep[]>([]);

  useEffect(() => {
    if (workflowQuery.data?.data.steps) {
      setSteps(workflowQuery.data.data.steps);
    }
  }, [workflowQuery.data]);

  const saveMutation = useMutation({
    mutationFn: (nextSteps: TrackingStep[]) =>
      authedFetch<TrackingWorkflowDto>(`shops/${shopId}/tracking/workflow`, {
        method: "PUT",
        body: JSON.stringify({ steps: nextSteps }),
      }),
    onSuccess: (res) => {
      setSteps(res.data.steps);
      queryClient.setQueryData(["tracking", shopId, "workflow"], res);
      showToast("Workflow saved.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  if (workflowQuery.isLoading) {
    return <Spinner label="Loading workflow..." />;
  }

  const moveStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setSteps(copy);
  };

  const addStep = () => {
    if (steps.length >= TRACKING_LIMITS.MAX_STEPS) return;
    const key = `step_${steps.length + 1}_${Date.now().toString().slice(-3)}`;
    setSteps([...steps, { key, name: { en: "New step", ne: "" } }]);
  };

  const removeStep = (idx: number) => {
    if (steps.length <= TRACKING_LIMITS.MIN_STEPS) return;
    setSteps(steps.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = steps.map((s) => ({
      key: s.key || toStepKey(s.name.en ?? "step"),
      name: {
        en: (s.name.en ?? "").trim(),
        ...(s.name.ne?.trim() ? { ne: s.name.ne.trim() } : {}),
      },
    }));
    saveMutation.mutate(cleaned);
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Workflow steps</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Between {TRACKING_LIMITS.MIN_STEPS} and {TRACKING_LIMITS.MAX_STEPS} steps. Steps used
              by open jobs cannot be removed.
            </p>
          </div>
          {canUpdate ? (
            <Button
              variant="secondary"
              disabled={steps.length >= TRACKING_LIMITS.MAX_STEPS}
              onClick={addStep}
            >
              Add step
            </Button>
          ) : null}
        </div>

        <div className="space-y-3">
          {steps.map((step, idx) => (
            <div
              key={step.key}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] p-3 sm:grid-cols-3 sm:items-end"
            >
              <Input
                label={`Step ${idx + 1} (English)`}
                required
                disabled={!canUpdate}
                value={step.name.en ?? ""}
                onChange={(e) => {
                  const copy = [...steps];
                  copy[idx] = { ...step, name: { ...step.name, en: e.target.value } };
                  setSteps(copy);
                }}
              />
              <Input
                label="Nepali"
                disabled={!canUpdate}
                value={step.name.ne ?? ""}
                onChange={(e) => {
                  const copy = [...steps];
                  copy[idx] = { ...step, name: { ...step.name, ne: e.target.value } };
                  setSteps(copy);
                }}
              />
              {canUpdate ? (
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    variant="secondary"
                    disabled={idx === 0}
                    onClick={() => moveStep(idx, -1)}
                  >
                    Up
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={idx === steps.length - 1}
                    onClick={() => moveStep(idx, 1)}
                  >
                    Down
                  </Button>
                  <Button
                    variant="danger"
                    disabled={steps.length <= TRACKING_LIMITS.MIN_STEPS}
                    onClick={() => removeStep(idx)}
                  >
                    Remove
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {canUpdate ? (
          <div className="flex justify-end">
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : "Save workflow"}
            </Button>
          </div>
        ) : null}
      </form>
    </Card>
  );
}
