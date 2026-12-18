"use client";

import { isValidHexColor, normalizeHexColor, SHOP_THEME_PRESETS } from "@chowk/shared";
import { deriveShopTheme } from "../../lib/theme";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

function isGreenOrRedHue(hex: string): boolean {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta < 0.15) return false;
  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;
  return hue <= 30 || hue >= 335 || (hue >= 100 && hue <= 165);
}

export function BrandColorPicker({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (next: string) => void;
  error?: string;
}) {
  const valid = isValidHexColor(value);
  const normalized = valid ? normalizeHexColor(value) : "";
  const derived = deriveShopTheme(valid ? normalized : undefined);
  const showStatusHint = valid && isGreenOrRedHue(normalized);

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-muted/40 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-heading text-base font-semibold text-foreground">Brand color</p>
          <p className="text-xs text-muted-foreground">
            Sets the primary color on your public shop pages. Leave blank for Qevyra violet default.
          </p>
        </div>
        {value ? (
          <Button type="button" variant="secondary" onClick={() => onChange("")}>
            Reset to default
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {SHOP_THEME_PRESETS.map((preset) => {
          const selected = value.trim().toUpperCase() === preset.hex.toUpperCase();
          return (
            <button
              key={preset.hex}
              type="button"
              onClick={() => onChange(preset.hex)}
              aria-label={`Select ${preset.name} (${preset.hex})`}
              title={`${preset.name} (${preset.hex})`}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform hover:scale-105 ${
                selected ? "border-foreground ring-2 ring-ring" : "border-border"
              }`}
              style={{ backgroundColor: preset.hex }}
            >
              {selected ? <span className="h-2.5 w-2.5 rounded-full bg-white" /> : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          <span>Picker</span>
          <input
            type="color"
            aria-label="Custom brand color picker"
            value={valid ? normalized : "#6D28D9"}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="h-11 w-16 cursor-pointer rounded-[10px] border border-input bg-card p-1 md:h-10"
          />
        </label>
        <div className="min-w-44 flex-1">
          <Input
            label="Hex color"
            placeholder="#6D28D9"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            error={error}
          />
        </div>
      </div>

      {derived.adjusted ? (
        <p className="text-xs font-medium text-muted-foreground">
          We adjusted the shade slightly so text stays readable.
        </p>
      ) : null}

      {showStatusHint ? (
        <p className="text-xs text-muted-foreground">
          Note: Green or red brand colors can look similar to status chips on tracking pages.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
        {(
          [
            {
              label: "Light preview",
              bg: "#FFFFFF",
              card: "#FFFFFF",
              fg: "#12123A",
              border: "#E4E0F5",
              statusBg: "#DCFCE7",
              statusFg: "#15803D",
              mode: derived.light,
            },
            {
              label: "Dark preview",
              bg: "#0B0B1F",
              card: "#14143A",
              fg: "#F5F3FF",
              border: "#2A2A5C",
              statusBg: "#0F3320",
              statusFg: "#4ADE80",
              mode: derived.dark,
            },
          ] as const
        ).map((preview) => (
          <div
            key={preview.label}
            className="overflow-hidden rounded-2xl border"
            style={{ backgroundColor: preview.bg, borderColor: preview.border, color: preview.fg }}
          >
            <div className="h-1.5 w-full" style={{ background: preview.mode.brandGradient }} />
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold opacity-75">{preview.label}</span>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                  style={{ backgroundColor: preview.statusBg, color: preview.statusFg }}
                >
                  Ready for pickup
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex min-h-9 items-center rounded-full px-4 text-xs font-medium"
                  style={{
                    backgroundColor: preview.mode.primary,
                    color: preview.mode.primaryForeground,
                  }}
                >
                  Primary button
                </span>
                <span
                  className="inline-flex min-h-9 items-center rounded-full px-3 text-xs font-medium"
                  style={{
                    backgroundColor: preview.mode.accentSurface,
                    color: preview.mode.primaryText,
                  }}
                >
                  Selected option
                </span>
                <span
                  className="text-xs font-medium underline"
                  style={{ color: preview.mode.primaryText }}
                >
                  View link
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
