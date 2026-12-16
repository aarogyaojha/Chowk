"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SHOP_LIMITS } from "@chowk/shared";
import type {
  CatalogCategoryInput,
  CatalogCategoryRecord,
  CatalogItemInput,
  CatalogItemRecord,
} from "../../lib/admin-types";
import { useAuth } from "../../lib/auth-context";
import { extractFieldErrors, friendlyErrorMessage } from "../../lib/error-helpers";
import { formatPrice } from "../../lib/shop-helpers";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { ConfirmDialog, Dialog } from "../ui/dialog";
import { EmptyState } from "../ui/empty-state";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Spinner } from "../ui/spinner";
import { Switch } from "../ui/switch";
import { Table } from "../ui/table";
import { Textarea } from "../ui/textarea";
import { useToast } from "../ui/toast";

interface ItemFormState {
  _id?: string;
  nameEn: string;
  nameNe: string;
  descEn: string;
  descNe: string;
  price: string;
  imageUrl: string;
  categoryId: string;
  available: boolean;
  featured: boolean;
  tags: string;
}

const EMPTY_ITEM_FORM: ItemFormState = {
  nameEn: "",
  nameNe: "",
  descEn: "",
  descNe: "",
  price: "",
  imageUrl: "",
  categoryId: "",
  available: true,
  featured: false,
  tags: "",
};

export function CatalogEditor({ shopId }: { shopId: string }) {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const canCreate = hasPermission("catalog:create");
  const canUpdate = hasPermission("catalog:update");
  const canDelete = hasPermission("catalog:delete");

  const [newCatEn, setNewCatEn] = useState("");
  const [newCatNe, setNewCatNe] = useState("");
  const [renameCat, setRenameCat] = useState<CatalogCategoryRecord | null>(null);
  const [renameEn, setRenameEn] = useState("");
  const [renameNe, setRenameNe] = useState("");
  const [deleteCatTarget, setDeleteCatTarget] = useState<CatalogCategoryRecord | null>(null);

  const [searchQ, setSearchQ] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterAvail, setFilterAvail] = useState("");
  const [filterFeatured, setFilterFeatured] = useState("");

  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [itemForm, setItemForm] = useState<ItemFormState>(EMPTY_ITEM_FORM);
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const [deleteItemTarget, setDeleteItemTarget] = useState<CatalogItemRecord | null>(null);

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkError, setBulkError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["catalog", shopId, "categories"],
    queryFn: () => authedFetch<CatalogCategoryRecord[]>(`shops/${shopId}/categories?limit=100`),
  });

  const itemsQuery = useQuery({
    queryKey: ["catalog", shopId, "items"],
    queryFn: () => authedFetch<CatalogItemRecord[]>(`shops/${shopId}/items?limit=100`),
  });

  const categories = useMemo(
    () => [...(categoriesQuery.data?.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [categoriesQuery.data],
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, CatalogCategoryRecord>();
    for (const c of categories) map.set(c._id, c);
    return map;
  }, [categories]);

  const items = useMemo(() => {
    const raw = itemsQuery.data?.data ?? [];
    return raw.filter((item) => {
      if (searchQ.trim()) {
        const needle = searchQ.trim().toLowerCase();
        const hit =
          item.name.en?.toLowerCase().includes(needle) ||
          item.name.ne?.toLowerCase().includes(needle);
        if (!hit) return false;
      }
      if (filterCat === "uncategorized" && item.categoryId) return false;
      if (filterCat && filterCat !== "uncategorized" && item.categoryId !== filterCat) return false;
      if (filterAvail === "true" && !item.available) return false;
      if (filterAvail === "false" && item.available) return false;
      if (filterFeatured === "true" && !item.featured) return false;
      return true;
    });
  }, [itemsQuery.data, searchQ, filterCat, filterAvail, filterFeatured]);

  const invalidateCatalog = () => {
    queryClient.invalidateQueries({ queryKey: ["catalog", shopId] });
  };

  const addCatMutation = useMutation({
    mutationFn: (payload: CatalogCategoryInput) =>
      authedFetch<CatalogCategoryRecord>(`shops/${shopId}/categories`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setNewCatEn("");
      setNewCatNe("");
      invalidateCatalog();
      showToast("Category added.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const updateCatMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CatalogCategoryInput> }) =>
      authedFetch<CatalogCategoryRecord>(`shops/${shopId}/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setRenameCat(null);
      invalidateCatalog();
      showToast("Category updated.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const deleteCatMutation = useMutation({
    mutationFn: (id: string) =>
      authedFetch(`shops/${shopId}/categories/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setDeleteCatTarget(null);
      invalidateCatalog();
      showToast("Category deleted.", "success");
    },
    onError: (err) => {
      setDeleteCatTarget(null);
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const saveItemMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: string; payload: CatalogItemInput }) =>
      id
        ? authedFetch<CatalogItemRecord>(`shops/${shopId}/items/${id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : authedFetch<CatalogItemRecord>(`shops/${shopId}/items`, {
            method: "POST",
            body: JSON.stringify(payload),
          }),
    onSuccess: () => {
      setItemDialogOpen(false);
      invalidateCatalog();
      showToast("Item saved.", "success");
    },
    onError: (err) => {
      setItemErrors(extractFieldErrors(err));
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id: string) => authedFetch(`shops/${shopId}/items/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setDeleteItemTarget(null);
      invalidateCatalog();
      showToast("Item deleted.", "success");
    },
    onError: (err) => showToast(friendlyErrorMessage(err), "error"),
  });

  const bulkMutation = useMutation({
    mutationFn: async (rawText: string) => {
      const lines = rawText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length === 0) throw new Error("Enter at least one line.");
      if (lines.length > SHOP_LIMITS.BULK_CREATE) {
        throw new Error(`Maximum ${SHOP_LIMITS.BULK_CREATE} items per bulk upload.`);
      }

      const existingByName = new Map<string, string>();
      for (const cat of categories) {
        if (cat.name.en) existingByName.set(cat.name.en.trim().toLowerCase(), cat._id);
      }

      const parsed = lines.map((line, index) => {
        const parts = line.split(",").map((p) => p.trim());
        const nameEn = parts[0];
        if (!nameEn) throw new Error(`Line ${index + 1}: item name is required.`);
        const priceRaw = parts[1];
        const price = priceRaw ? Number(priceRaw) : undefined;
        if (priceRaw && (Number.isNaN(price) || (price as number) < 0)) {
          throw new Error(`Line ${index + 1}: invalid price "${priceRaw}".`);
        }
        const categoryName = parts[2] || "";
        return { nameEn, price, categoryName };
      });

      const missingCatNames = [
        ...new Set(
          parsed
            .map((p) => p.categoryName)
            .filter((name) => name && !existingByName.has(name.toLowerCase())),
        ),
      ];

      let nextOrder = categories.length;
      for (const catName of missingCatNames) {
        const created = await authedFetch<CatalogCategoryRecord>(`shops/${shopId}/categories`, {
          method: "POST",
          body: JSON.stringify({ name: { en: catName, ne: catName }, sortOrder: nextOrder++ }),
        });
        existingByName.set(catName.toLowerCase(), created.data._id);
      }

      const payload: CatalogItemInput[] = parsed.map((entry, idx) => ({
        name: { en: entry.nameEn, ne: entry.nameEn },
        ...(entry.price !== undefined ? { price: entry.price } : {}),
        ...(entry.categoryName
          ? { categoryId: existingByName.get(entry.categoryName.toLowerCase()) ?? null }
          : {}),
        available: true,
        featured: false,
        sortOrder: (itemsQuery.data?.data?.length ?? 0) + idx,
      }));

      return authedFetch<CatalogItemRecord[]>(`shops/${shopId}/items/bulk`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (res) => {
      setBulkOpen(false);
      setBulkText("");
      setBulkError(null);
      invalidateCatalog();
      showToast(`Added ${res.data.length} items.`, "success");
    },
    onError: (err) => {
      setBulkError(friendlyErrorMessage(err, "Bulk upload failed."));
    },
  });

  const handleMoveCategory = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const current = categories[index];
    const neighbor = categories[targetIndex];
    try {
      await Promise.all([
        authedFetch(`shops/${shopId}/categories/${current._id}`, {
          method: "PATCH",
          body: JSON.stringify({ sortOrder: targetIndex }),
        }),
        authedFetch(`shops/${shopId}/categories/${neighbor._id}`, {
          method: "PATCH",
          body: JSON.stringify({ sortOrder: index }),
        }),
      ]);
      invalidateCatalog();
    } catch (err) {
      showToast(friendlyErrorMessage(err), "error");
    }
  };

  const openCreateItem = () => {
    setItemErrors({});
    setItemForm(EMPTY_ITEM_FORM);
    setItemDialogOpen(true);
  };

  const openEditItem = (item: CatalogItemRecord) => {
    setItemErrors({});
    setItemForm({
      _id: item._id,
      nameEn: item.name.en ?? "",
      nameNe: item.name.ne ?? "",
      descEn: item.description?.en ?? "",
      descNe: item.description?.ne ?? "",
      price: item.price !== undefined ? String(item.price) : "",
      imageUrl: item.imageUrl ?? "",
      categoryId: item.categoryId ?? "",
      available: item.available,
      featured: item.featured,
      tags: item.tags.join(", "),
    });
    setItemDialogOpen(true);
  };

  const handleSaveItem = (event: FormEvent) => {
    event.preventDefault();
    setItemErrors({});
    const name: Record<string, string> = { en: itemForm.nameEn.trim() };
    if (itemForm.nameNe.trim()) name.ne = itemForm.nameNe.trim();

    const description: Record<string, string> = {};
    if (itemForm.descEn.trim()) description.en = itemForm.descEn.trim();
    if (itemForm.descNe.trim()) description.ne = itemForm.descNe.trim();

    const tags = itemForm.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: CatalogItemInput = {
      name,
      ...(Object.keys(description).length > 0 ? { description } : {}),
      categoryId: itemForm.categoryId || null,
      ...(itemForm.price.trim() ? { price: Number(itemForm.price) } : {}),
      ...(itemForm.imageUrl.trim() ? { imageUrl: itemForm.imageUrl.trim() } : {}),
      available: itemForm.available,
      featured: itemForm.featured,
      tags,
    };

    saveItemMutation.mutate({ id: itemForm._id, payload });
  };

  return (
    <div className="space-y-6">
      <div
        role="status"
        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-900"
      >
        Changes appear on the public site within 30 seconds.
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Categories</h2>
        </div>

        {canCreate ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCatEn.trim()) return;
              const name: Record<string, string> = { en: newCatEn.trim() };
              if (newCatNe.trim()) name.ne = newCatNe.trim();
              addCatMutation.mutate({ name, sortOrder: categories.length });
            }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end"
          >
            <Input
              label="Category name (English)"
              required
              value={newCatEn}
              onChange={(e) => setNewCatEn(e.target.value)}
              placeholder="e.g. Momo"
            />
            <Input
              label="Category name (Nepali)"
              value={newCatNe}
              onChange={(e) => setNewCatNe(e.target.value)}
              placeholder="मोमो"
            />
            <Button type="submit" disabled={addCatMutation.isPending}>
              Add category
            </Button>
          </form>
        ) : null}

        {categoriesQuery.isLoading ? (
          <Spinner label="Loading categories..." />
        ) : categories.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
            {categories.map((cat, idx) => (
              <li
                key={cat._id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold">{cat.name.en}</p>
                  {cat.name.ne ? (
                    <p className="text-xs text-[var(--text-secondary)]">{cat.name.ne}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {canUpdate ? (
                    <>
                      <Button
                        variant="secondary"
                        disabled={idx === 0}
                        onClick={() => handleMoveCategory(idx, -1)}
                        aria-label={`Move ${cat.name.en} up`}
                      >
                        Up
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={idx === categories.length - 1}
                        onClick={() => handleMoveCategory(idx, 1)}
                        aria-label={`Move ${cat.name.en} down`}
                      >
                        Down
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setRenameCat(cat);
                          setRenameEn(cat.name.en ?? "");
                          setRenameNe(cat.name.ne ?? "");
                        }}
                      >
                        Rename
                      </Button>
                    </>
                  ) : null}
                  {canDelete ? (
                    <Button variant="danger" onClick={() => setDeleteCatTarget(cat)}>
                      Delete
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Items</h2>
          <div className="flex flex-wrap gap-2">
            {canCreate ? (
              <>
                <Button variant="secondary" onClick={() => setBulkOpen(true)}>
                  Bulk add
                </Button>
                <Button onClick={openCreateItem}>Add item</Button>
              </>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Search items"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Item name"
          />
          <Select
            label="Category"
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            options={[
              { value: "", label: "All categories" },
              { value: "uncategorized", label: "Uncategorized" },
              ...categories.map((c) => ({ value: c._id, label: c.name.en })),
            ]}
          />
          <Select
            label="Availability"
            value={filterAvail}
            onChange={(e) => setFilterAvail(e.target.value)}
            options={[
              { value: "", label: "All" },
              { value: "true", label: "Available" },
              { value: "false", label: "Hidden" },
            ]}
          />
          <Select
            label="Featured"
            value={filterFeatured}
            onChange={(e) => setFilterFeatured(e.target.value)}
            options={[
              { value: "", label: "All" },
              { value: "true", label: "Featured only" },
            ]}
          />
        </div>

        {itemsQuery.isLoading ? (
          <Spinner label="Loading items..." />
        ) : items.length === 0 ? (
          <EmptyState title="No items match" description="Add an item or adjust your filters." />
        ) : (
          <Table>
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)] text-xs font-semibold uppercase text-[var(--text-secondary)]">
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {items.map((item) => {
                const cat = item.categoryId ? categoryMap.get(item.categoryId) : null;
                return (
                  <tr key={item._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name.en}
                            className="h-10 w-12 shrink-0 rounded-md object-cover"
                          />
                        ) : null}
                        <div>
                          <p className="font-semibold">{item.name.en}</p>
                          {item.name.ne ? (
                            <p className="text-xs text-[var(--text-secondary)]">{item.name.ne}</p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {cat ? cat.name.en : "—"}
                    </td>
                    <td className="px-4 py-3 font-medium">{formatPrice(item.price) ?? "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={item.available ? "success" : "neutral"}>
                          {item.available ? "Available" : "Hidden"}
                        </Badge>
                        {item.featured ? <Badge variant="info">Featured</Badge> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {canUpdate ? (
                          <Button variant="secondary" onClick={() => openEditItem(item)}>
                            Edit
                          </Button>
                        ) : null}
                        {canDelete ? (
                          <Button variant="danger" onClick={() => setDeleteItemTarget(item)}>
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
        )}
      </Card>

      <Dialog open={Boolean(renameCat)} onClose={() => setRenameCat(null)} title="Rename category">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!renameCat || !renameEn.trim()) return;
            const name: Record<string, string> = { en: renameEn.trim() };
            if (renameNe.trim()) name.ne = renameNe.trim();
            updateCatMutation.mutate({ id: renameCat._id, payload: { name } });
          }}
          className="space-y-4"
        >
          <Input
            label="Name (English)"
            required
            value={renameEn}
            onChange={(e) => setRenameEn(e.target.value)}
          />
          <Input
            label="Name (Nepali)"
            value={renameNe}
            onChange={(e) => setRenameNe(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRenameCat(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateCatMutation.isPending}>
              Save
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteCatTarget)}
        onClose={() => setDeleteCatTarget(null)}
        onConfirm={() => deleteCatTarget && deleteCatMutation.mutate(deleteCatTarget._id)}
        title="Delete category"
        description={`Delete "${deleteCatTarget?.name.en}"? Categories with assigned items cannot be deleted.`}
        confirmLabel="Delete"
        isPending={deleteCatMutation.isPending}
      />

      <Dialog
        open={itemDialogOpen}
        onClose={() => setItemDialogOpen(false)}
        title={itemForm._id ? "Edit item" : "Add item"}
      >
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Name (English)"
              required
              value={itemForm.nameEn}
              onChange={(e) => setItemForm({ ...itemForm, nameEn: e.target.value })}
              error={itemErrors["name.en"] ?? itemErrors.name}
            />
            <Input
              label="Name (Nepali)"
              value={itemForm.nameNe}
              onChange={(e) => setItemForm({ ...itemForm, nameNe: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Textarea
              label="Description (English)"
              value={itemForm.descEn}
              onChange={(e) => setItemForm({ ...itemForm, descEn: e.target.value })}
            />
            <Textarea
              label="Description (Nepali)"
              value={itemForm.descNe}
              onChange={(e) => setItemForm({ ...itemForm, descNe: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Price (Rs.)"
              type="number"
              min="0"
              step="0.01"
              value={itemForm.price}
              onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
              error={itemErrors.price}
            />
            <Select
              label="Category"
              value={itemForm.categoryId}
              onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
              options={[
                { value: "", label: "Uncategorized" },
                ...categories.map((c) => ({ value: c._id, label: c.name.en })),
              ]}
            />
          </div>
          <Input
            label="Image URL"
            type="url"
            value={itemForm.imageUrl}
            onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
            error={itemErrors.imageUrl}
          />
          {itemForm.imageUrl ? (
            <div className="aspect-[4/3] w-40 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
              <img src={itemForm.imageUrl} alt="Preview" className="h-full w-full object-cover" />
            </div>
          ) : null}
          <Input
            label="Tags (comma separated)"
            value={itemForm.tags}
            onChange={(e) => setItemForm({ ...itemForm, tags: e.target.value })}
            placeholder="Popular, Spicy"
          />
          <div className="flex flex-wrap gap-6">
            <Switch
              checked={itemForm.available}
              onChange={(available) => setItemForm({ ...itemForm, available })}
              label="Available"
            />
            <Switch
              checked={itemForm.featured}
              onChange={(featured) => setItemForm({ ...itemForm, featured })}
              label="Featured"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setItemDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveItemMutation.isPending}>
              {saveItemMutation.isPending ? "Saving..." : "Save item"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteItemTarget)}
        onClose={() => setDeleteItemTarget(null)}
        onConfirm={() => deleteItemTarget && deleteItemMutation.mutate(deleteItemTarget._id)}
        title="Delete item"
        description={`Delete "${deleteItemTarget?.name.en}" from the catalog?`}
        confirmLabel="Delete"
        isPending={deleteItemMutation.isPending}
      />

      <Dialog open={bulkOpen} onClose={() => setBulkOpen(false)} title="Bulk add items">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setBulkError(null);
            bulkMutation.mutate(bulkText);
          }}
          className="space-y-4"
        >
          {bulkError ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
            >
              {bulkError}
            </div>
          ) : null}
          <Textarea
            label="Items (one per line: Name, price, category)"
            rows={8}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={"Chicken Momo, 350, Momo\nMasala Tea, 80, Drinks"}
            hint={`Up to ${SHOP_LIMITS.BULK_CREATE} lines. Missing categories are created automatically.`}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setBulkOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={bulkMutation.isPending}>
              {bulkMutation.isPending ? "Uploading..." : "Add items"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
