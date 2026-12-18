"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BUSINESS_TYPES,
  DEFAULT_TEMPLATE_COLORS,
  SHOP_THEME_PRESETS,
  ShopStatus,
  isValidHexColor,
  normalizeHexColor,
  templateHas,
  validateSlug,
  type BusinessType,
} from "@chowk/shared";
import type { ShopHoursItem, ShopRecord, UpdateShopInput } from "../../lib/admin-types";
import { useAuth } from "../../lib/auth-context";
import { extractFieldErrors, friendlyErrorMessage } from "../../lib/error-helpers";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { ConfirmDialog } from "../ui/dialog";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Switch } from "../ui/switch";
import { Tabs, type TabItem } from "../ui/tabs";
import { Textarea } from "../ui/textarea";
import { useToast } from "../ui/toast";
import { CatalogEditor } from "./catalog-editor";
import { QrGenerator } from "./qr-generator";
import { TrackingManager } from "./tracking-manager";
import { TrackingWorkflowEditor } from "./tracking-workflow-editor";

const DAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function normalizeHours(hours?: ShopHoursItem[]): ShopHoursItem[] {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => {
    const existing = hours?.find((h) => h.day === day);
    return {
      day,
      open: existing?.open ?? "09:00",
      close: existing?.close ?? "18:00",
      closed: existing?.closed ?? false,
    };
  });
}

function i18nPair(en: string, ne: string): Record<string, string> | undefined {
  const obj: Record<string, string> = {};
  if (en.trim()) obj.en = en.trim();
  if (ne.trim()) obj.ne = ne.trim();
  return Object.keys(obj).length > 0 ? obj : undefined;
}

export function ShopProfileEditor({
  shop,
  mode,
}: {
  shop: ShopRecord;
  mode: "superadmin" | "admin";
}) {
  const { authedFetch, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { showToast } = useToast();

  const tabs: TabItem[] =
    mode === "superadmin"
      ? [
          { id: "basic", label: "Basic" },
          { id: "content", label: "Content" },
          { id: "contact", label: "Contact & Location" },
          { id: "hours", label: "Hours" },
          { id: "social", label: "Social & Images" },
          ...(templateHas(shop.templateType, "catalog")
            ? [{ id: "catalog", label: "Catalog" }]
            : []),
          ...(templateHas(shop.templateType, "tracking")
            ? [{ id: "tracking", label: "Tracking" }]
            : []),
          ...(templateHas(shop.templateType, "qr") ? [{ id: "qr", label: "QR Codes" }] : []),
          { id: "danger", label: "Danger zone" },
        ]
      : [
          { id: "content", label: "Content" },
          { id: "contact", label: "Contact & Location" },
          { id: "hours", label: "Hours" },
          { id: "social", label: "Social & Images" },
        ];

  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Basic
  const [slug, setSlug] = useState(shop.slug);
  const [businessTypes, setBusinessTypes] = useState<BusinessType[]>(() =>
    shop.businessTypes?.length ? shop.businessTypes : [shop.businessType],
  );
  const [status, setStatus] = useState<`${ShopStatus}`>(shop.status);
  const [defaultLanguage, setDefaultLanguage] = useState(shop.defaultLanguage || "en");
  const [enableNepali, setEnableNepali] = useState(shop.enabledLanguages.includes("ne"));

  // Content
  const [nameEn, setNameEn] = useState(shop.name.en ?? "");
  const [nameNe, setNameNe] = useState(shop.name.ne ?? "");
  const [shortEn, setShortEn] = useState(shop.shortDescription?.en ?? "");
  const [shortNe, setShortNe] = useState(shop.shortDescription?.ne ?? "");
  const [welcomeEn, setWelcomeEn] = useState(shop.welcome?.en ?? "");
  const [welcomeNe, setWelcomeNe] = useState(shop.welcome?.ne ?? "");
  const [aboutEn, setAboutEn] = useState(shop.about?.en ?? "");
  const [aboutNe, setAboutNe] = useState(shop.about?.ne ?? "");
  const [whatEn, setWhatEn] = useState(shop.whatWeDo?.en ?? "");
  const [whatNe, setWhatNe] = useState(shop.whatWeDo?.ne ?? "");
  const [storyEn, setStoryEn] = useState(shop.story?.en ?? "");
  const [storyNe, setStoryNe] = useState(shop.story?.ne ?? "");

  // Contact & Location
  const [phone, setPhone] = useState(shop.contact?.phone ?? "");
  const [whatsapp, setWhatsapp] = useState(shop.contact?.whatsapp ?? "");
  const [email, setEmail] = useState(shop.contact?.email ?? "");
  const [addrEn, setAddrEn] = useState(shop.location?.address?.en ?? "");
  const [addrNe, setAddrNe] = useState(shop.location?.address?.ne ?? "");
  const [mapUrl, setMapUrl] = useState(shop.location?.mapUrl ?? "");
  const [lat, setLat] = useState(shop.location?.lat !== undefined ? String(shop.location.lat) : "");
  const [lng, setLng] = useState(shop.location?.lng !== undefined ? String(shop.location.lng) : "");

  // Hours
  const [hours, setHours] = useState<ShopHoursItem[]>(() => normalizeHours(shop.openingHours));

  // Social & Images
  const [facebook, setFacebook] = useState(shop.social?.facebook ?? "");
  const [instagram, setInstagram] = useState(shop.social?.instagram ?? "");
  const [tiktok, setTiktok] = useState(shop.social?.tiktok ?? "");
  const [website, setWebsite] = useState(shop.social?.website ?? "");
  const [googleReviewUrl, setGoogleReviewUrl] = useState(shop.googleReviewUrl ?? "");
  const [logoUrl, setLogoUrl] = useState(shop.logoUrl ?? "");
  const [heroImageUrl, setHeroImageUrl] = useState(shop.heroImageUrl ?? "");
  const [themeColor, setThemeColor] = useState(shop.themeColor ?? "");

  // Danger zone
  const [confirmSuspend, setConfirmSuspend] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const patchEndpoint = mode === "superadmin" ? `shops/${shop._id}` : "shop";
  const canEditProfile =
    mode === "superadmin" ? hasPermission("shops:update") : hasPermission("shop-profile:update");

  const saveMutation = useMutation({
    mutationFn: (payload: UpdateShopInput) =>
      authedFetch<ShopRecord>(patchEndpoint, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      setFieldErrors({});
      queryClient.invalidateQueries({ queryKey: [mode === "superadmin" ? "superadmin" : "admin"] });
      showToast("Shop updated.", "success");
    },
    onError: (err) => {
      setFieldErrors(extractFieldErrors(err));
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => authedFetch(`shops/${shop._id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["superadmin", "shops"] });
      showToast("Shop deleted.", "success");
      router.push("/superadmin/shops");
    },
    onError: (err) => {
      setConfirmDelete(false);
      showToast(friendlyErrorMessage(err), "error");
    },
  });

  const handleSaveBasic = (e: FormEvent) => {
    e.preventDefault();
    const check = validateSlug(slug.trim().toLowerCase());
    if (!check.valid) {
      setFieldErrors({ slug: "Invalid or reserved slug." });
      return;
    }
    if (businessTypes.length === 0) {
      setFieldErrors({ businessTypes: "Select at least one category." });
      return;
    }
    saveMutation.mutate({
      slug: slug.trim().toLowerCase(),
      businessType: businessTypes[0],
      businessTypes,
      status,
      defaultLanguage,
      enabledLanguages: enableNepali ? ["en", "ne"] : ["en"],
    });
  };

  const handleSaveContent = (e: FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      name: i18nPair(nameEn, nameNe) ?? { en: shop.name.en },
      shortDescription: i18nPair(shortEn, shortNe),
      welcome: i18nPair(welcomeEn, welcomeNe),
      about: i18nPair(aboutEn, aboutNe),
      whatWeDo: i18nPair(whatEn, whatNe),
      story: i18nPair(storyEn, storyNe),
    });
  };

  const handleSaveContact = (e: FormEvent) => {
    e.preventDefault();
    const address = i18nPair(addrEn, addrNe);
    saveMutation.mutate({
      contact: {
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(whatsapp.trim() ? { whatsapp: whatsapp.trim() } : {}),
        ...(email.trim() ? { email: email.trim() } : {}),
      },
      location: {
        ...(address ? { address } : {}),
        ...(mapUrl.trim() ? { mapUrl: mapUrl.trim() } : {}),
        ...(lat.trim() ? { lat: Number(lat) } : {}),
        ...(lng.trim() ? { lng: Number(lng) } : {}),
      },
    });
  };

  const handleSaveHours = (e: FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({ openingHours: hours });
  };

  const handleSaveSocial = (e: FormEvent) => {
    e.preventDefault();
    const trimmedColor = themeColor.trim();
    if (trimmedColor && !isValidHexColor(trimmedColor)) {
      setFieldErrors({ themeColor: "Use a valid 6-digit hex color like #15803d." });
      return;
    }
    saveMutation.mutate({
      social: {
        ...(facebook.trim() ? { facebook: facebook.trim() } : {}),
        ...(instagram.trim() ? { instagram: instagram.trim() } : {}),
        ...(tiktok.trim() ? { tiktok: tiktok.trim() } : {}),
        ...(website.trim() ? { website: website.trim() } : {}),
      },
      ...(googleReviewUrl.trim() ? { googleReviewUrl: googleReviewUrl.trim() } : {}),
      ...(logoUrl.trim() ? { logoUrl: logoUrl.trim() } : {}),
      ...(heroImageUrl.trim() ? { heroImageUrl: heroImageUrl.trim() } : {}),
      themeColor: trimmedColor ? normalizeHexColor(trimmedColor) : null,
    });
  };

  return (
    <div className="space-y-6">
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "basic" && mode === "superadmin" ? (
        <Card>
          <form onSubmit={handleSaveBasic} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Template"
                value={shop.templateType}
                disabled
                hint="Template cannot be changed after creation."
              />
              <Input
                label="Slug"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                error={fieldErrors.slug}
              />
              <Select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as `${ShopStatus}`)}
                options={Object.values(ShopStatus).map((s) => ({ value: s, label: s }))}
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Shop categories (ads in these categories are hidden on this shop)
              </p>
              <div className="flex flex-wrap gap-2">
                {BUSINESS_TYPES.map((category) => {
                  const selected = businessTypes.includes(category);
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setFieldErrors((prev) => ({ ...prev, businessTypes: "" }));
                        setBusinessTypes((prev) => {
                          if (prev.includes(category)) {
                            return prev.length > 1 ? prev.filter((c) => c !== category) : prev;
                          }
                          return [...prev, category];
                        });
                      }}
                      className={`inline-flex min-h-11 items-center rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.businessTypes ? (
                <p className="text-xs font-medium text-red-600">{fieldErrors.businessTypes}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Default language"
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value)}
                options={[
                  { value: "en", label: "English (en)" },
                  { value: "ne", label: "Nepali (ne)" },
                ]}
              />
              <div className="flex items-end">
                <Switch
                  checked={enableNepali}
                  onChange={setEnableNepali}
                  label="Enable Nepali (ne)"
                />
              </div>
            </div>
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Brand colour</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Used for buttons, badges, and highlights on your public shop site. Leave blank
                    for template default ({DEFAULT_TEMPLATE_COLORS[shop.templateType]}).
                  </p>
                </div>
                {themeColor ? (
                  <Button type="button" variant="secondary" onClick={() => setThemeColor("")}>
                    Use template default
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SHOP_THEME_PRESETS.map((preset) => {
                  const selected = themeColor.trim().toLowerCase() === preset.hex;
                  return (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setThemeColor(preset.hex)}
                      aria-label={`Select ${preset.name} (${preset.hex})`}
                      title={`${preset.name} (${preset.hex})`}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                        selected
                          ? "border-[var(--text-primary)] ring-2 ring-[var(--text-primary)]/30"
                          : "border-[var(--border-subtle)]"
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {selected ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-white shadow-xs" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                  <span>Picker</span>
                  <input
                    type="color"
                    aria-label="Custom brand colour picker"
                    value={
                      isValidHexColor(themeColor)
                        ? normalizeHexColor(themeColor)
                        : DEFAULT_TEMPLATE_COLORS[shop.templateType]
                    }
                    onChange={(e) => setThemeColor(e.target.value)}
                    className="h-11 w-16 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1"
                  />
                </label>
                <div className="min-w-40 flex-1">
                  <Input
                    label="Hex colour"
                    placeholder={DEFAULT_TEMPLATE_COLORS[shop.templateType]}
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                    error={fieldErrors.themeColor}
                  />
                </div>
              </div>
            </div>

            {canEditProfile ? (
              <div className="flex justify-end">
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save basic settings"}
                </Button>
              </div>
            ) : null}
          </form>
        </Card>
      ) : null}

      {activeTab === "content" ? (
        <Card>
          <form onSubmit={handleSaveContent} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Shop name (English)"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
              />
              <Input
                label="Shop name (Nepali)"
                value={nameNe}
                onChange={(e) => setNameNe(e.target.value)}
              />
              <Input
                label="Short description (English)"
                value={shortEn}
                onChange={(e) => setShortEn(e.target.value)}
              />
              <Input
                label="Short description (Nepali)"
                value={shortNe}
                onChange={(e) => setShortNe(e.target.value)}
              />
              <Input
                label="Welcome heading (English)"
                value={welcomeEn}
                onChange={(e) => setWelcomeEn(e.target.value)}
              />
              <Input
                label="Welcome heading (Nepali)"
                value={welcomeNe}
                onChange={(e) => setWelcomeNe(e.target.value)}
              />
              <Textarea
                label="About (English)"
                value={aboutEn}
                onChange={(e) => setAboutEn(e.target.value)}
              />
              <Textarea
                label="About (Nepali)"
                value={aboutNe}
                onChange={(e) => setAboutNe(e.target.value)}
              />
              <Textarea
                label="What we do (English)"
                value={whatEn}
                onChange={(e) => setWhatEn(e.target.value)}
              />
              <Textarea
                label="What we do (Nepali)"
                value={whatNe}
                onChange={(e) => setWhatNe(e.target.value)}
              />
              <Textarea
                label="Story (English)"
                value={storyEn}
                onChange={(e) => setStoryEn(e.target.value)}
              />
              <Textarea
                label="Story (Nepali)"
                value={storyNe}
                onChange={(e) => setStoryNe(e.target.value)}
              />
            </div>
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Brand colour</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Used for buttons, badges, and highlights on your public shop site. Leave blank
                    for template default ({DEFAULT_TEMPLATE_COLORS[shop.templateType]}).
                  </p>
                </div>
                {themeColor ? (
                  <Button type="button" variant="secondary" onClick={() => setThemeColor("")}>
                    Use template default
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SHOP_THEME_PRESETS.map((preset) => {
                  const selected = themeColor.trim().toLowerCase() === preset.hex;
                  return (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setThemeColor(preset.hex)}
                      aria-label={`Select ${preset.name} (${preset.hex})`}
                      title={`${preset.name} (${preset.hex})`}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                        selected
                          ? "border-[var(--text-primary)] ring-2 ring-[var(--text-primary)]/30"
                          : "border-[var(--border-subtle)]"
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {selected ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-white shadow-xs" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                  <span>Picker</span>
                  <input
                    type="color"
                    aria-label="Custom brand colour picker"
                    value={
                      isValidHexColor(themeColor)
                        ? normalizeHexColor(themeColor)
                        : DEFAULT_TEMPLATE_COLORS[shop.templateType]
                    }
                    onChange={(e) => setThemeColor(e.target.value)}
                    className="h-11 w-16 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1"
                  />
                </label>
                <div className="min-w-40 flex-1">
                  <Input
                    label="Hex colour"
                    placeholder={DEFAULT_TEMPLATE_COLORS[shop.templateType]}
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                    error={fieldErrors.themeColor}
                  />
                </div>
              </div>
            </div>

            {canEditProfile ? (
              <div className="flex justify-end">
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save content"}
                </Button>
              </div>
            ) : null}
          </form>
        </Card>
      ) : null}

      {activeTab === "contact" ? (
        <Card>
          <form onSubmit={handleSaveContact} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Input
                label="WhatsApp"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors["contact.email"]}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Address (English)"
                value={addrEn}
                onChange={(e) => setAddrEn(e.target.value)}
              />
              <Input
                label="Address (Nepali)"
                value={addrNe}
                onChange={(e) => setAddrNe(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Map URL"
                type="url"
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                error={fieldErrors["location.mapUrl"]}
              />
              <Input
                label="Latitude"
                type="number"
                step="any"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
              />
              <Input
                label="Longitude"
                type="number"
                step="any"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
              />
            </div>
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Brand colour</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Used for buttons, badges, and highlights on your public shop site. Leave blank
                    for template default ({DEFAULT_TEMPLATE_COLORS[shop.templateType]}).
                  </p>
                </div>
                {themeColor ? (
                  <Button type="button" variant="secondary" onClick={() => setThemeColor("")}>
                    Use template default
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SHOP_THEME_PRESETS.map((preset) => {
                  const selected = themeColor.trim().toLowerCase() === preset.hex;
                  return (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setThemeColor(preset.hex)}
                      aria-label={`Select ${preset.name} (${preset.hex})`}
                      title={`${preset.name} (${preset.hex})`}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                        selected
                          ? "border-[var(--text-primary)] ring-2 ring-[var(--text-primary)]/30"
                          : "border-[var(--border-subtle)]"
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {selected ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-white shadow-xs" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                  <span>Picker</span>
                  <input
                    type="color"
                    aria-label="Custom brand colour picker"
                    value={
                      isValidHexColor(themeColor)
                        ? normalizeHexColor(themeColor)
                        : DEFAULT_TEMPLATE_COLORS[shop.templateType]
                    }
                    onChange={(e) => setThemeColor(e.target.value)}
                    className="h-11 w-16 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1"
                  />
                </label>
                <div className="min-w-40 flex-1">
                  <Input
                    label="Hex colour"
                    placeholder={DEFAULT_TEMPLATE_COLORS[shop.templateType]}
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                    error={fieldErrors.themeColor}
                  />
                </div>
              </div>
            </div>

            {canEditProfile ? (
              <div className="flex justify-end">
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save contact & location"}
                </Button>
              </div>
            ) : null}
          </form>
        </Card>
      ) : null}

      {activeTab === "hours" ? (
        <Card>
          <form onSubmit={handleSaveHours} className="space-y-4">
            <div className="space-y-3">
              {hours.map((row, idx) => (
                <div
                  key={row.day}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-subtle)] p-3 sm:grid-cols-4 sm:items-center"
                >
                  <span className="text-sm font-semibold">{DAY_LABELS[row.day]}</span>
                  <Input
                    label="Open"
                    type="time"
                    disabled={Boolean(row.closed)}
                    value={row.open}
                    onChange={(e) => {
                      const next = [...hours];
                      next[idx] = { ...row, open: e.target.value };
                      setHours(next);
                    }}
                  />
                  <Input
                    label="Close"
                    type="time"
                    disabled={Boolean(row.closed)}
                    value={row.close}
                    onChange={(e) => {
                      const next = [...hours];
                      next[idx] = { ...row, close: e.target.value };
                      setHours(next);
                    }}
                  />
                  <Switch
                    checked={Boolean(row.closed)}
                    onChange={(closed) => {
                      const next = [...hours];
                      next[idx] = { ...row, closed };
                      setHours(next);
                    }}
                    label="Closed"
                  />
                </div>
              ))}
            </div>
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Brand colour</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Used for buttons, badges, and highlights on your public shop site. Leave blank
                    for template default ({DEFAULT_TEMPLATE_COLORS[shop.templateType]}).
                  </p>
                </div>
                {themeColor ? (
                  <Button type="button" variant="secondary" onClick={() => setThemeColor("")}>
                    Use template default
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SHOP_THEME_PRESETS.map((preset) => {
                  const selected = themeColor.trim().toLowerCase() === preset.hex;
                  return (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setThemeColor(preset.hex)}
                      aria-label={`Select ${preset.name} (${preset.hex})`}
                      title={`${preset.name} (${preset.hex})`}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                        selected
                          ? "border-[var(--text-primary)] ring-2 ring-[var(--text-primary)]/30"
                          : "border-[var(--border-subtle)]"
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {selected ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-white shadow-xs" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                  <span>Picker</span>
                  <input
                    type="color"
                    aria-label="Custom brand colour picker"
                    value={
                      isValidHexColor(themeColor)
                        ? normalizeHexColor(themeColor)
                        : DEFAULT_TEMPLATE_COLORS[shop.templateType]
                    }
                    onChange={(e) => setThemeColor(e.target.value)}
                    className="h-11 w-16 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1"
                  />
                </label>
                <div className="min-w-40 flex-1">
                  <Input
                    label="Hex colour"
                    placeholder={DEFAULT_TEMPLATE_COLORS[shop.templateType]}
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                    error={fieldErrors.themeColor}
                  />
                </div>
              </div>
            </div>

            {canEditProfile ? (
              <div className="flex justify-end">
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save hours"}
                </Button>
              </div>
            ) : null}
          </form>
        </Card>
      ) : null}

      {activeTab === "social" ? (
        <Card>
          <form onSubmit={handleSaveSocial} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Facebook URL"
                type="url"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                error={fieldErrors["social.facebook"]}
              />
              <Input
                label="Instagram URL"
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                error={fieldErrors["social.instagram"]}
              />
              <Input
                label="TikTok URL"
                type="url"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                error={fieldErrors["social.tiktok"]}
              />
              <Input
                label="Website URL"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                error={fieldErrors["social.website"]}
              />
              <Input
                label="Google Review URL"
                type="url"
                value={googleReviewUrl}
                onChange={(e) => setGoogleReviewUrl(e.target.value)}
                error={fieldErrors.googleReviewUrl}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Input
                  label="Logo URL"
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  error={fieldErrors.logoUrl}
                />
                {logoUrl ? (
                  <div className="h-20 w-20 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
                    <img src={logoUrl} alt="Logo preview" className="h-full w-full object-cover" />
                  </div>
                ) : null}
              </div>
              <div className="space-y-2">
                <Input
                  label="Hero image URL"
                  type="url"
                  value={heroImageUrl}
                  onChange={(e) => setHeroImageUrl(e.target.value)}
                  error={fieldErrors.heroImageUrl}
                />
                {heroImageUrl ? (
                  <div className="aspect-[12/7] w-full max-w-xs overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
                    <img
                      src={heroImageUrl}
                      alt="Hero preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Brand colour</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Used for buttons, badges, and highlights on your public shop site. Leave blank
                    for template default ({DEFAULT_TEMPLATE_COLORS[shop.templateType]}).
                  </p>
                </div>
                {themeColor ? (
                  <Button type="button" variant="secondary" onClick={() => setThemeColor("")}>
                    Use template default
                  </Button>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SHOP_THEME_PRESETS.map((preset) => {
                  const selected = themeColor.trim().toLowerCase() === preset.hex;
                  return (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setThemeColor(preset.hex)}
                      aria-label={`Select ${preset.name} (${preset.hex})`}
                      title={`${preset.name} (${preset.hex})`}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                        selected
                          ? "border-[var(--text-primary)] ring-2 ring-[var(--text-primary)]/30"
                          : "border-[var(--border-subtle)]"
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {selected ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-white shadow-xs" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                  <span>Picker</span>
                  <input
                    type="color"
                    aria-label="Custom brand colour picker"
                    value={
                      isValidHexColor(themeColor)
                        ? normalizeHexColor(themeColor)
                        : DEFAULT_TEMPLATE_COLORS[shop.templateType]
                    }
                    onChange={(e) => setThemeColor(e.target.value)}
                    className="h-11 w-16 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1"
                  />
                </label>
                <div className="min-w-40 flex-1">
                  <Input
                    label="Hex colour"
                    placeholder={DEFAULT_TEMPLATE_COLORS[shop.templateType]}
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                    error={fieldErrors.themeColor}
                  />
                </div>
              </div>
            </div>

            {canEditProfile ? (
              <div className="flex justify-end">
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Saving..." : "Save social & images"}
                </Button>
              </div>
            ) : null}
          </form>
        </Card>
      ) : null}

      {activeTab === "catalog" && mode === "superadmin" ? (
        <CatalogEditor shopId={shop._id} />
      ) : null}

      {activeTab === "tracking" && mode === "superadmin" && shop.templateType === "TRACKING" ? (
        <div className="space-y-8">
          <TrackingManager shopId={shop._id} shopSlug={shop.slug} />
          <TrackingWorkflowEditor shopId={shop._id} />
        </div>
      ) : null}

      {activeTab === "qr" && mode === "superadmin" && shop.templateType === "MENU_QR" ? (
        <QrGenerator slug={shop.slug} shopName={shop.name.en} />
      ) : null}

      {activeTab === "danger" && mode === "superadmin" ? (
        <Card className="space-y-4 border-red-200">
          <h2 className="text-lg font-bold text-red-900">Danger zone</h2>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-4">
            <div>
              <p className="font-semibold">Suspend shop</p>
              <p className="text-sm text-[var(--text-secondary)]">
                Hides the public site while preserving shop data.
              </p>
            </div>
            <Button
              variant="secondary"
              disabled={shop.status === "SUSPENDED" || saveMutation.isPending}
              onClick={() => setConfirmSuspend(true)}
            >
              {shop.status === "SUSPENDED" ? "Already suspended" : "Suspend shop"}
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/40 p-4">
            <div>
              <p className="font-semibold text-red-900">Delete shop</p>
              <p className="text-sm text-red-800">Soft-deletes the shop and frees its slug.</p>
            </div>
            <Button
              variant="danger"
              disabled={!hasPermission("shops:delete") || deleteMutation.isPending}
              onClick={() => setConfirmDelete(true)}
            >
              Delete shop
            </Button>
          </div>

          <ConfirmDialog
            open={confirmSuspend}
            onClose={() => setConfirmSuspend(false)}
            onConfirm={() => {
              setConfirmSuspend(false);
              saveMutation.mutate({ status: "SUSPENDED" });
            }}
            title="Suspend shop"
            description={`Suspend "${shop.name.en}"? Its public site will return 404 until reactivated.`}
            confirmLabel="Suspend"
            confirmVariant="primary"
          />

          <ConfirmDialog
            open={confirmDelete}
            onClose={() => setConfirmDelete(false)}
            onConfirm={() => deleteMutation.mutate()}
            title="Delete shop"
            description={`Soft-delete "${shop.name.en}"?`}
            confirmLabel="Delete"
            isPending={deleteMutation.isPending}
          />
        </Card>
      ) : null}
    </div>
  );
}
