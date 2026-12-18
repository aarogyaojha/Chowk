"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";

interface QrEntry {
  id: string;
  label: string;
  url: string;
  dataUrl: string;
}

export function QrGenerator({ slug, shopName }: { slug: string; shopName: string }) {
  const [tableCount, setTableCount] = useState(10);
  const [entries, setEntries] = useState<QrEntry[]>([]);

  useEffect(() => {
    let active = true;
    const clamped = Math.max(1, Math.min(100, Number.isFinite(tableCount) ? tableCount : 1));
    const base =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

    const targets: Array<{ id: string; label: string; url: string }> = [
      { id: "home", label: `${shopName} (Counter sign)`, url: `${base}/${slug}` },
      ...Array.from({ length: clamped }, (_, i) => {
        const n = i + 1;
        return {
          id: `table-${n}`,
          label: `Table ${n}`,
          url: `${base}/${slug}/catalog?table=${n}`,
        };
      }),
    ];

    (async () => {
      const generated = await Promise.all(
        targets.map(async (item) => ({
          ...item,
          dataUrl: await QRCode.toDataURL(item.url, {
            width: 280,
            margin: 2,
            color: { dark: "#000000", light: "#FFFFFF" },
          }),
        })),
      );
      if (active) setEntries(generated);
    })();

    return () => {
      active = false;
    };
  }, [slug, shopName, tableCount]);

  return (
    <div className="space-y-6">
      <Card className="no-print flex flex-wrap items-end justify-between gap-4">
        <div className="w-48">
          <Input
            label="Number of tables (1–100)"
            type="number"
            min={1}
            max={100}
            value={tableCount}
            onChange={(e) => setTableCount(Number(e.target.value))}
          />
        </div>
        <Button onClick={() => window.print()}>Print QR codes</Button>
      </Card>

      <div className="qr-print-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <Card
            key={entry.id}
            className="qr-print-card flex flex-col items-center gap-3 overflow-hidden p-0 text-center"
          >
            <div className="h-1.5 w-full bg-primary print:border-b print:border-black print:bg-black" />
            <div className="flex w-full flex-col items-center gap-3 p-5">
              <div className="rounded-xl bg-white p-2">
                <img src={entry.dataUrl} alt={entry.label} className="h-44 w-44" />
              </div>
              <div className="w-full min-w-0">
                <p className="font-heading font-semibold text-foreground">{entry.label}</p>
                <p className="truncate text-xs text-muted-foreground">{entry.url}</p>
              </div>
              <p className="text-[11px] font-medium text-muted-foreground">Powered by Qevyra</p>
              <a
                href={entry.dataUrl}
                download={`${slug}-${entry.id}.png`}
                className="no-print inline-flex min-h-11 items-center justify-center rounded-full border border-input px-4 py-2 text-xs font-medium text-foreground hover:bg-muted"
              >
                Download PNG
              </a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
