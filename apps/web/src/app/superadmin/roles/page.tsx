"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RoleScope, type PermissionDto, type RoleDto } from "@chowk/shared";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { ConfirmDialog, Dialog } from "../../../components/ui/dialog";
import { EmptyState } from "../../../components/ui/empty-state";
import { Input } from "../../../components/ui/input";
import { Select } from "../../../components/ui/select";
import { Spinner } from "../../../components/ui/spinner";
import { Table } from "../../../components/ui/table";
import { useToast } from "../../../components/ui/toast";
import { useAuth } from "../../../lib/auth-context";
import { extractFieldErrors, friendlyErrorMessage } from "../../../lib/error-helpers";

interface RoleFormState {
  id?: string;
  name: string;
  slug: string;
  description: string;
  scope: `${RoleScope}`;
  permissions: string[];
}

const EMPTY_ROLE: RoleFormState = {
  name: "",
  slug: "",
  description: "",
  scope: "SHOP",
  permissions: [],
};

export default function SuperadminRolesPage() {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const canCreate = hasPermission("roles:create");
  const canUpdate = hasPermission("roles:update");
  const canDelete = hasPermission("roles:delete");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<RoleFormState>(EMPTY_ROLE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<RoleDto | null>(null);

  const rolesQuery = useQuery({
    queryKey: ["superadmin", "roles"],
    enabled: hasPermission("roles:read"),
    queryFn: () => authedFetch<RoleDto[]>("roles"),
  });

  const permissionsQuery = useQuery({
    queryKey: ["permissions"],
    queryFn: () => authedFetch<PermissionDto[]>("permissions"),
  });

  const allPermissions = useMemo(() => permissionsQuery.data?.data ?? [], [permissionsQuery.data]);

  const groupedPermissions = useMemo(() => {
    const allowed = allPermissions.filter((p) => p.scope === "BOTH" || p.scope === form.scope);
    const groups = new Map<string, PermissionDto[]>();
    for (const perm of allowed) {
      const resource = perm.key.split(":")[0] ?? "other";
      const list = groups.get(resource);
      if (list) list.push(perm);
      else groups.set(resource, [perm]);
    }
    return [...groups.entries()];
  }, [allPermissions, form.scope]);

  const saveMutation = useMutation({
    mutationFn: (payload: { id?: string; body: Record<string, unknown> }) =>
      payload.id
        ? authedFetch<RoleDto>(`roles/${payload.id}`, {
            method: "PATCH",
            body: JSON.stringify(payload.body),
          })
        : authedFetch<RoleDto>("roles", {
            method: "POST",
            body: JSON.stringify(payload.body),
          }),
    onSuccess: () => {
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["superadmin", "roles"] });
      showToast("Role saved.", "success");
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => authedFetch(`roles/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["superadmin", "roles"] });
      showToast("Role deleted.", "success");
    },
    onError: (err) => {
      setDeleteTarget(null);
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const openCreate = () => {
    setFieldErrors({});
    setForm(EMPTY_ROLE);
    setDialogOpen(true);
  };

  const openEdit = (role: RoleDto) => {
    setFieldErrors({});
    setForm({
      id: role.id,
      name: role.name,
      slug: role.slug,
      description: role.description,
      scope: role.scope,
      permissions: role.permissions,
    });
    setDialogOpen(true);
  };

  const togglePermission = (key: string) => {
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(key)
        ? prev.permissions.filter((p) => p !== key)
        : [...prev.permissions, key],
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    const allowedKeys = new Set(
      allPermissions.filter((p) => p.scope === "BOTH" || p.scope === form.scope).map((p) => p.key),
    );
    const filteredPerms = form.permissions.filter((p) => allowedKeys.has(p));

    if (form.id) {
      saveMutation.mutate({
        id: form.id,
        body: {
          name: form.name.trim(),
          description: form.description.trim(),
          scope: form.scope,
          permissions: filteredPerms,
        },
      });
    } else {
      saveMutation.mutate({
        body: {
          name: form.name.trim(),
          slug: form.slug.trim().toLowerCase(),
          description: form.description.trim(),
          scope: form.scope,
          permissions: filteredPerms,
        },
      });
    }
  };

  const roles = rolesQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Roles</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            System roles are locked; custom roles can be configured by scope.
          </p>
        </div>
        {canCreate ? <Button onClick={openCreate}>New role</Button> : null}
      </div>

      {rolesQuery.isLoading ? (
        <Spinner label="Loading roles..." />
      ) : roles.length === 0 ? (
        <EmptyState title="No roles found" />
      ) : (
        <Table>
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-xs font-semibold uppercase text-[var(--text-secondary)]">
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Scope</th>
              <th className="px-4 py-3">Permissions</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {roles.map((role) => (
              <tr key={role.id}>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{role.name}</span>
                    {role.isSystem ? <Badge variant="info">System</Badge> : null}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {role.slug} · {role.description}
                  </p>
                </td>
                <td className="px-4 py-3 font-medium">{role.scope}</td>
                <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                  {role.permissions.includes("*")
                    ? "All permissions (*)"
                    : `${role.permissions.length} permissions`}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {role.isSystem ? (
                      <Badge variant="neutral">Locked</Badge>
                    ) : (
                      <>
                        {canUpdate ? (
                          <Button variant="secondary" onClick={() => openEdit(role)}>
                            Edit
                          </Button>
                        ) : null}
                        {canDelete ? (
                          <Button variant="danger" onClick={() => setDeleteTarget(role)}>
                            Delete
                          </Button>
                        ) : null}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={form.id ? "Edit role" : "New role"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={fieldErrors.name}
            />
            <Input
              label="Slug"
              required
              disabled={Boolean(form.id)}
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              error={fieldErrors.slug}
              placeholder="menu_editor"
            />
          </div>
          <Input
            label="Description"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            error={fieldErrors.description}
          />
          <Select
            label="Scope"
            value={form.scope}
            onChange={(e) =>
              setForm({ ...form, scope: e.target.value as `${RoleScope}`, permissions: [] })
            }
            options={[
              { value: "SHOP", label: "SHOP" },
              { value: "PLATFORM", label: "PLATFORM" },
            ]}
          />

          <div className="space-y-3">
            <p className="text-sm font-semibold">Permissions ({form.scope})</p>
            <div className="max-h-64 space-y-3 overflow-y-auto rounded-xl border border-[var(--border-subtle)] p-3">
              {groupedPermissions.map(([resource, perms]) => (
                <div key={resource} className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                    {resource}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {perms.map((perm) => (
                      <label
                        key={perm.key}
                        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs hover:bg-[var(--surface-muted)]"
                      >
                        <input
                          type="checkbox"
                          checked={form.permissions.includes(perm.key)}
                          onChange={() => togglePermission(perm.key)}
                          className="h-4 w-4"
                        />
                        <span className="font-medium">{perm.key}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving..." : "Save role"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete role"
        description={`Delete custom role "${deleteTarget?.name}"? Roles assigned to users cannot be deleted.`}
        confirmLabel="Delete"
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
