import { MapPin, Phone } from "lucide-react";
import type { PublicShop } from "@chowk/shared";
import { mapHref, telHref, whatsappHref } from "../../../lib/shop-helpers";
import { WhatsAppIcon } from "./brand-icons";

export function MobileStickyActionBar({ shop, lang }: { shop: PublicShop; lang: string }) {
  const phoneLink = telHref(shop.contact?.phone);
  const waLink = whatsappHref(shop.contact?.whatsapp);
  const locationLink = mapHref(shop.location);

  if (!phoneLink && !waLink && !locationLink) {
    return null;
  }

  return (
    <nav
      aria-label={lang === "ne" ? "द्रुत सम्पर्क" : "Quick contact actions"}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center gap-2">
        {phoneLink ? (
          <a
            href={phoneLink}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lang === "ne" ? "फोन" : "Call"}</span>
          </a>
        ) : null}
        {waLink ? (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>WhatsApp</span>
          </a>
        ) : null}
        {locationLink ? (
          <a
            href={locationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lang === "ne" ? "ठेगाना" : "Directions"}</span>
          </a>
        ) : null}
      </div>
    </nav>
  );
}
