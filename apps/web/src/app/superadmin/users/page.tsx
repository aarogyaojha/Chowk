"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserStatus, type PermissionDto, type RoleDto, type UserDto } from "@chowk/shared";
import { Badge, type BadgeVariant } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { ConfirmDialog, Dialog } from "../../../components/ui/dialog";
import { EmptyState } from "../../../components/ui/empty-state";
import { Input } from "../../../components/ui/input";
import { Pagination } from "../../../components/ui/pagination";
import { Select } from "../../../components/ui/select";
import { Spinner } from "../../../components/ui/spinner";
import { Table } from "../../../components/ui/table";
import { Tabs } from "../../../components/ui/tabs";
import { Textarea } from "../../../components/ui/textarea";
import { useToast } from "../../../components/ui/toast";
import type { ShopRecord } from "../../../lib/admin-types";
import { useAuth } from "../../../lib/auth-context";
import { extractFieldErrors, friendlyErrorMessage } from "../../../lib/error-helpers";

const STATUS_BADGE: Record<`${UserStatus}`, BadgeVariant> = {
  ACTIVE: "success",
  PENDING: "warning",
  DISABLED: "danger",
};

export default function SuperadminUsersPage() {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const canCreate = hasPermission("users:create");
  const canUpdate = hasPermission("users:update");
  const canDelete = hasPermission("users:delete");
  const canApprove = hasPermission("users:approve");
  const canAssignRoles = hasPermission("users:assign-roles");
  const canAssignPerms = hasPermission("users:assign-permissions");

  const [tab, setTab] = useState("all");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [shopFilter, setShopFilter] = useState("");
  const [page, setPage] = useState(1);

  // Create user dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [cName, setCName] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cPassword, setCPassword] = useState("");
  const [cShopId, setCShopId] = useState("");
  const [cRoleIds, setCRoleIds] = useState<string[]>([]);
  const [cErrors, setCErrors] = useState<Record<string, string>>({});

  // Edit user dialog
  const [editUser, setEditUser] = useState<UserDto | null>(null);
  const [eName, setEName] = useState("");
  const [ePhone, setEPhone] = useState("");
  const [eStatus, setEStatus] = useState<`${UserStatus}`>("ACTIVE");
  const [eRoleIds, setERoleIds] = useState<string[]>([]);
  const [eGrant, setEGrant] = useState<string[]>([]);
  const [eDeny, setEDeny] = useState<string[]>([]);
  const [eErrors, setEErrors] = useState<Record<string, string>>({});

  // Approve / Reject / Delete
  const [approveUser, setApproveUser] = useState<UserDto | null>(null);
  const [approveShopId, setApproveShopId] = useState("");
  const [approveRoleId, setApproveRoleId] = useState("");

  const [rejectUser, setRejectUser] = useState<UserDto | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const [deleteUser, setDeleteUser] = useState<UserDto | null>(null);

  const effectiveStatus = tab === "pending" ? "PENDING" : statusFilter;
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (effectiveStatus) params.set("status", effectiveStatus);
  if (roleFilter) params.set("role", roleFilter);
  if (shopFilter) params.set("shopId", shopFilter);

  const usersQuery = useQuery({
    queryKey: ["superadmin", "users", tab, statusFilter, roleFilter, shopFilter, page],
    enabled: hasPermission("users:read"),
    queryFn: () => authedFetch<UserDto[]>(`users?${params.toString()}`),
  });

  const rolesQuery = useQuery({
    queryKey: ["superadmin", "roles"],
    enabled: hasPermission("roles:read"),
    queryFn: () => authedFetch<RoleDto[]>("roles"),
  });

  const shopsQuery = useQuery({
    queryKey: ["superadmin", "shops", "for-users"],
    enabled: hasPermission("shops:read"),
    queryFn: () => authedFetch<ShopRecord[]>("shops?limit=100"),
  });

  const permissionsQuery = useQuery({
    queryKey: ["permissions"],
    queryFn: () => authedFetch<PermissionDto[]>("permissions"),
  });

  const roles = useMemo(() => rolesQuery.data?.data ?? [], [rolesQuery.data]);
  const shops = useMemo(() => shopsQuery.data?.data ?? [], [shopsQuery.data]);
  const allPermissions = useMemo(() => permissionsQuery.data?.data ?? [], [permissionsQuery.data]);

  const roleMap = useMemo(() => {
    const m = new Map<string, RoleDto>();
    for (const r of roles) m.set(r.id, r);
    return m;
  }, [roles]);

  const shopMap = useMemo(() => {
    const m = new Map<string, ShopRecord>();
    for (const s of shops) m.set(s._id, s);
    return m;
  }, [shops]);

  const invalidateUsers = () => {
    queryClient.invalidateQueries({ queryKey: ["superadmin", "users"] });
  };

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      authedFetch<UserDto>("users", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => {
      setCreateOpen(false);
      invalidateUsers();
      showToast("User created.", "success");
    },
    onError: (err) => {
      setCErrors(extractFieldErrors(err));
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const editMutation = useMutation({
    mutationFn: async () => {
      if (!editUser) return;
      if (canUpdate) {
        await authedFetch(`users/${editUser.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: eName.trim(),
            phone: ePhone.trim() || null,
            ...(editUser.status !== "PENDING" ? { status: eStatus } : {}),
          }),
        });
      }
      if (canAssignRoles) {
        await authedFetch(`users/${editUser.id}/roles`, {
          method: "PUT",
          body: JSON.stringify({ roleIds: eRoleIds }),
        });
      }
      if (canAssignPerms) {
        await authedFetch(`users/${editUser.id}/permissions`, {
          method: "PUT",
          body: JSON.stringify({ grant: eGrant, deny: eDeny }),
        });
      }
    },
    onSuccess: () => {
      setEditUser(null);
      invalidateUsers();
      showToast("User updated.", "success");
    },
    onError: (err) => {
      setEErrors(extractFieldErrors(err));
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const approveMutation = useMutation({
    mutationFn: () => {
      if (!approveUser) throw new Error("No user selected");
      return authedFetch<UserDto>(`users/${approveUser.id}/approve`, {
        method: "POST",
        body: JSON.stringify({ shopId: approveShopId, roleIds: [approveRoleId] }),
      });
    },
    onSuccess: () => {
      setApproveUser(null);
      invalidateUsers();
      showToast("User approved.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const rejectMutation = useMutation({
    mutationFn: () => {
      if (!rejectUser) throw new Error("No user selected");
      return authedFetch(`users/${rejectUser.id}/reject`, {
        method: "POST",
        body: JSON.stringify({ ...(rejectReason.trim() ? { reason: rejectReason.trim() } : {}) }),
      });
    },
    onSuccess: () => {
      setRejectUser(null);
      setRejectReason("");
      invalidateUsers();
      showToast("Registration rejected.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => authedFetch(`users/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setDeleteUser(null);
      invalidateUsers();
      showToast("User deleted.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const openApprove = (user: UserDto) => {
    const defaultShopAdmin = roles.find((r) => r.slug === "shop_admin");
    setApproveUser(user);
    setApproveShopId(shops[0]?._id ?? "");
    setApproveRoleId(defaultShopAdmin?.id ?? roles.find((r) => r.scope === "SHOP")?.id ?? "");
  };

  const openEdit = (user: UserDto) => {
    setEErrors({});
    setEditUser(user);
    setEName(user.name);
    setEPhone(user.phone ?? "");
    setEStatus(user.status);
    setERoleIds(user.roleIds);
    setEGrant(user.grantedPermissions);
    setEDeny(user.deniedPermissions);
  };

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    setCErrors({});
    createMutation.mutate({
      name: cName.trim(),
      email: cEmail.trim(),
      password: cPassword,
      ...(cPhone.trim() ? { phone: cPhone.trim() } : {}),
      shopId: cShopId || null,
      roleIds: cRoleIds,
    });
  };

  const users = usersQuery.data?.data ?? [];
  const meta = usersQuery.data?.meta;

  const editScope = editUser?.shopId ? "SHOP" : "PLATFORM";
  const scopedRolesForEdit = roles.filter((r) => r.scope === editScope);
  const scopedPermsForEdit = allPermissions.filter(
    (p) => p.scope === "BOTH" || p.scope === editScope,
  );

  const createScope = cShopId ? "SHOP" : "PLATFORM";
  const scopedRolesForCreate = roles.filter((r) => r.scope === createScope);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage platform and shop users, roles, permissions, and pending approvals.
          </p>
        </div>
        {canCreate ? (
          <Button
            onClick={() => {
              setCErrors({});
              setCName("");
              setCEmail("");
              setCPhone("");
              setCPassword("");
              setCShopId("");
              setCRoleIds([]);
              setCreateOpen(true);
            }}
          >
            New user
          </Button>
        ) : null}
      </div>

      <Tabs
        tabs={[
          { id: "all", label: "All" },
          { id: "pending", label: "Pending" },
        ]}
        activeTab={tab}
        onChange={(next) => {
          setTab(next);
          setPage(1);
        }}
      />

      <Card>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {tab === "all" ? (
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: "", label: "All statuses" },
                ...Object.values(UserStatus).map((s) => ({ value: s, label: s })),
              ]}
            />
          ) : null}
          <Select
            label="Role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All roles" },
              ...roles.map((r) => ({ value: r.id, label: r.name })),
            ]}
          />
          <Select
            label="Shop"
            value={shopFilter}
            onChange={(e) => {
              setShopFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "All shops" },
              ...shops.map((s) => ({ value: s._id, label: s.name.en })),
            ]}
          />
        </div>
      </Card>

      {usersQuery.isLoading ? (
        <Spinner label="Loading users..." />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <>
          <Table>
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-xs font-semibold uppercase text-[var(--text-secondary)]">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Shop</th>
                <th className="px-4 py-3">Roles</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {users.map((user) => {
                const shop = user.shopId ? shopMap.get(user.shopId) : null;
                return (
                  <tr key={user.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {user.email}
                        {user.phone ? ` · ${user.phone}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {shop ? shop.name.en : user.shopId ? user.shopId : "Platform"}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {user.roleIds.length > 0
                        ? user.roleIds.map((id) => roleMap.get(id)?.name ?? id).join(", ")
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_BADGE[user.status]}>{user.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {user.status === "PENDING" && canApprove ? (
                          <>
                            <Button onClick={() => openApprove(user)}>Approve</Button>
                            <Button variant="danger" onClick={() => setRejectUser(user)}>
                              Reject
                            </Button>
                          </>
                        ) : null}
                        {canUpdate || canAssignRoles || canAssignPerms ? (
                          <Button variant="secondary" onClick={() => openEdit(user)}>
                            Edit
                          </Button>
                        ) : null}
                        {canDelete ? (
                          <Button variant="danger" onClick={() => setDeleteUser(user)}>
                            Delete
                          </Button>
                        ) : null}
                      </div>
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

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="Create user">
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Name"
            required
            value={cName}
            onChange={(e) => setCName(e.target.value)}
            error={cErrors.name}
          />
          <Input
            label="Email"
            type="email"
            required
            value={cEmail}
            onChange={(e) => setCEmail(e.target.value)}
            error={cErrors.email}
          />
          <Input
            label="Phone (optional)"
            value={cPhone}
            onChange={(e) => setCPhone(e.target.value)}
            error={cErrors.phone}
          />
          <Input
            label="Password"
            type="password"
            required
            minLength={8}
            value={cPassword}
            onChange={(e) => setCPassword(e.target.value)}
            error={cErrors.password}
          />
          <Select
            label="Shop (leave empty for Platform user)"
            value={cShopId}
            onChange={(e) => {
              setCShopId(e.target.value);
              setCRoleIds([]);
            }}
            options={[
              { value: "", label: "Platform (no shop)" },
              ...shops.map((s) => ({ value: s._id, label: s.name.en })),
            ]}
          />
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Roles ({createScope})</p>
            <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] p-2">
              {scopedRolesForCreate.map((r) => (
                <label
                  key={r.id}
                  className="flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={cRoleIds.includes(r.id)}
                    onChange={() =>
                      setCRoleIds((prev) =>
                        prev.includes(r.id) ? prev.filter((x) => x !== r.id) : [...prev, r.id],
                      )
                    }
                  />
                  <span>{r.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : "Create user"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title={`Edit ${editUser?.name ?? "user"}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            editMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="Name"
            required
            value={eName}
            onChange={(e) => setEName(e.target.value)}
            error={eErrors.name}
          />
          <Input
            label="Phone"
            value={ePhone}
            onChange={(e) => setEPhone(e.target.value)}
            error={eErrors.phone}
          />
          {editUser?.status !== "PENDING" ? (
            <Select
              label="Status"
              value={eStatus}
              onChange={(e) => setEStatus(e.target.value as `${UserStatus}`)}
              options={[
                { value: "ACTIVE", label: "ACTIVE" },
                { value: "DISABLED", label: "DISABLED" },
              ]}
            />
          ) : null}

          {canAssignRoles ? (
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Roles ({editScope})</p>
              <div className="space-y-1 rounded-xl border border-[var(--border-subtle)] p-2">
                {scopedRolesForEdit.map((r) => (
                  <label
                    key={r.id}
                    className="flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={eRoleIds.includes(r.id)}
                      onChange={() =>
                        setERoleIds((prev) =>
                          prev.includes(r.id) ? prev.filter((x) => x !== r.id) : [...prev, r.id],
                        )
                      }
                    />
                    <span>{r.name}</span>
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          {canAssignPerms ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">Direct permissions ({editScope})</p>
              <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-[var(--border-subtle)] p-2 text-xs">
                {scopedPermsForEdit.map((p) => {
                  const state = eGrant.includes(p.key)
                    ? "grant"
                    : eDeny.includes(p.key)
                      ? "deny"
                      : "inherit";
                  return (
                    <div
                      key={p.key}
                      className="flex flex-wrap items-center justify-between gap-2 rounded px-2 py-1 hover:bg-[var(--surface-muted)]"
                    >
                      <span className="font-medium">{p.key}</span>
                      <select
                        aria-label={`Override ${p.key}`}
                        value={state}
                        onChange={(ev) => {
                          const v = ev.target.value;
                          setEGrant((prev) =>
                            v === "grant"
                              ? [...prev.filter((x) => x !== p.key), p.key]
                              : prev.filter((x) => x !== p.key),
                          );
                          setEDeny((prev) =>
                            v === "deny"
                              ? [...prev.filter((x) => x !== p.key), p.key]
                              : prev.filter((x) => x !== p.key),
                          );
                        }}
                        className="min-h-8 rounded border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2 py-1"
                      >
                        <option value="inherit">Inherit</option>
                        <option value="grant">Grant</option>
                        <option value="deny">Deny</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={editMutation.isPending}>
              {editMutation.isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(approveUser)}
        onClose={() => setApproveUser(null)}
        title={`Approve ${approveUser?.name ?? ""}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            approveMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select
            label="Assign shop"
            required
            value={approveShopId}
            onChange={(e) => setApproveShopId(e.target.value)}
            options={shops.map((s) => ({ value: s._id, label: `${s.name.en} (/${s.slug})` }))}
          />
          <Select
            label="Assign role"
            required
            value={approveRoleId}
            onChange={(e) => setApproveRoleId(e.target.value)}
            options={roles
              .filter((r) => r.scope === "SHOP")
              .map((r) => ({ value: r.id, label: r.name }))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setApproveUser(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={approveMutation.isPending || !approveShopId || !approveRoleId}
            >
              {approveMutation.isPending ? "Approving..." : "Approve user"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(rejectUser)}
        onClose={() => setRejectUser(null)}
        title={`Reject ${rejectUser?.name ?? ""}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            rejectMutation.mutate();
          }}
          className="space-y-4"
        >
          <Textarea
            label="Reason (optional)"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRejectUser(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={rejectMutation.isPending}>
              {rejectMutation.isPending ? "Rejecting..." : "Reject user"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteUser)}
        onClose={() => setDeleteUser(null)}
        onConfirm={() => deleteUser && deleteMutation.mutate(deleteUser.id)}
        title="Delete user"
        description={`Soft-delete "${deleteUser?.name}" (${deleteUser?.email})?`}
        confirmLabel="Delete"
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
