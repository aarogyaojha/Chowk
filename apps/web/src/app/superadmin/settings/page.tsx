"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ApiErrorDetail, PlatformSettings } from "@chowk/shared";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { Spinner } from "../../../components/ui/spinner";
import { Switch } from "../../../components/ui/switch";
import { useToast } from "../../../components/ui/toast";
import { ApiClientError } from "../../../lib/api-client";
import { useAuth } from "../../../lib/auth-context";
import { friendlyErrorMessage } from "../../../lib/error-helpers";

export default function SuperadminSettingsPage() {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const canUpdate = hasPermission("settings:update");

  const settingsQuery = useQuery({
    queryKey: ["superadmin", "settings"],
    enabled: hasPermission("settings:read"),
    queryFn: () => authedFetch<PlatformSettings>("settings"),
  });

  const server = settingsQuery.data?.data;
  const [draft, setDraft] = useState<PlatformSettings | null>(null);
  const [validationDetails, setValidationDetails] = useState<ApiErrorDetail[]>([]);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    if (server) setDraft(server);
  }, [server]);

  const patchMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      authedFetch<PlatformSettings>("settings", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      setDraft(res.data);
      setValidationDetails([]);
      setErrorBanner(null);
      queryClient.setQueryData(["superadmin", "settings"], res);
      showToast("Platform settings saved.", "success");
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.code === "COMMON_VALIDATION_FAILED") {
        setValidationDetails(err.details);
      } else {
        setValidationDetails([]);
      }
      setErrorBanner(friendlyErrorMessage(err));
    },
  });

  if (settingsQuery.isLoading || !draft) {
    return <Spinner label="Loading settings..." />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!server) return;
    setValidationDetails([]);
    setErrorBanner(null);

    const changed: Record<string, unknown> = {};
    if (draft.selfRegistration.enabled !== server.selfRegistration.enabled) {
      changed.selfRegistration = { enabled: draft.selfRegistration.enabled };
    }
    const phonePatch: Record<string, boolean> = {};
    if (draft.phone.enabled !== server.phone.enabled) {
      phonePatch.enabled = draft.phone.enabled;
    }
    if (draft.phone.verificationRequired !== server.phone.verificationRequired) {
      phonePatch.verificationRequired = draft.phone.verificationRequired;
    }
    if (Object.keys(phonePatch).length > 0) {
      changed.phone = phonePatch;
    }
    if (draft.sms.enabled !== server.sms.enabled) {
      changed.sms = { enabled: draft.sms.enabled };
    }

    if (Object.keys(changed).length === 0) {
      showToast("No changes to save.", "info");
      return;
    }

    patchMutation.mutate(changed);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Control registration, phone numbers, and SMS verification switches.
        </p>
      </div>

      <div
        role="note"
        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900"
      >
        SMS notifications require an active <code>SMS_PROVIDER</code> configured on the API server.
      </div>

      {errorBanner ? (
        <div
          role="alert"
          className="space-y-1 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <p className="font-semibold">{errorBanner}</p>
          {validationDetails.length > 0 ? (
            <ul className="list-disc pl-5">
              {validationDetails.map((d) => (
                <li key={`${d.field}-${d.message}`}>
                  <span className="font-medium">{d.field}:</span> {d.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-4">
            <Switch
              checked={draft.selfRegistration.enabled}
              disabled={!canUpdate}
              onChange={(enabled) => setDraft({ ...draft, selfRegistration: { enabled } })}
              label="Allow self-registration (/register)"
            />
            <p className="text-xs text-[var(--text-secondary)]">
              New accounts start as PENDING and require superadmin approval.
            </p>
          </div>

          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-4">
            <Switch
              checked={draft.phone.enabled}
              disabled={!canUpdate}
              onChange={(enabled) => setDraft({ ...draft, phone: { ...draft.phone, enabled } })}
              label="Enable phone numbers"
            />
            <p className="text-xs text-[var(--text-secondary)]">
              Allows storing phone numbers and signing in with phone + password.
            </p>
          </div>

          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-4">
            <Switch
              checked={draft.sms.enabled}
              disabled={!canUpdate}
              onChange={(enabled) => setDraft({ ...draft, sms: { enabled } })}
              label="Enable SMS notifications"
            />
            <p className="text-xs text-[var(--text-secondary)]">
              Requires phone numbers to be enabled.
            </p>
          </div>

          <div className="space-y-1">
            <Switch
              checked={draft.phone.verificationRequired}
              disabled={!canUpdate}
              onChange={(verificationRequired) =>
                setDraft({
                  ...draft,
                  phone: { ...draft.phone, verificationRequired },
                })
              }
              label="Require phone OTP verification"
            />
            <p className="text-xs text-[var(--text-secondary)]">
              Requires both phone numbers and SMS notifications to be enabled.
            </p>
          </div>

          {canUpdate ? (
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={patchMutation.isPending}>
                {patchMutation.isPending ? "Saving..." : "Save settings"}
              </Button>
            </div>
          ) : null}
        </form>
      </Card>
    </div>
  );
}
