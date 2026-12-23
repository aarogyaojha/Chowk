import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { PublicShop, PublicShopHours } from "@chowk/shared";
import { Container } from "../ui/container";
import {
  isOpenNow,
  localized,
  mapHref,
  telHref,
  websiteHref,
  whatsappHref,
} from "../../lib/shop-helpers";
import {
  FacebookIcon,
  GoogleIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "./general-store/brand-icons";
import { TEMPLATE_CONFIG } from "./template-config";

const DAY_NAMES_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES_NE = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];

function OpeningHoursBlock({ hours, lang }: { hours: PublicShopHours[]; lang: string }) {
  if (hours.length === 0) return null;
  const openNow = isOpenNow(hours);
  const sorted = [...hours].sort((a, b) => a.day - b.day);
  const dayNames = lang === "ne" ? DAY_NAMES_NE : DAY_NAMES_EN;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-foreground">
          {lang === "ne" ? "खुल्ने समय" : "Opening hours"}
        </h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            openNow ? "bg-accent-surface text-primary-text" : "bg-muted text-muted-foreground"
          }`}
        >
          {openNow
            ? lang === "ne"
              ? "अहिले खुला छ"
              : "Open now"
            : lang === "ne"
              ? "बन्द छ"
              : "Closed"}
        </span>
      </div>
      <dl className="space-y-1 text-sm">
        {sorted.map((entry) => (
          <div key={entry.day} className="flex justify-between gap-4">
            <dt className="font-medium text-foreground">{dayNames[entry.day] ?? entry.day}</dt>
            <dd className="text-muted-foreground">
              {entry.closed ? (lang === "ne" ? "बन्द" : "Closed") : `${entry.open} – ${entry.close}`}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ShopFooter({ shop, lang }: { shop: PublicShop; lang: string }) {
  const isGeneral =
    shop.templateType === "GENERAL" ||
    shop.templateType === "MENU_QR" ||
    shop.templateType === "TRACKING";
  const name = localized(shop.name, lang);
  const config = TEMPLATE_CONFIG[shop.templateType];
  const hours = shop.openingHours ?? [];
  const address = localized(shop.location?.address, lang);
  const locationLink = mapHref(shop.location);
  const websiteLink = websiteHref(shop.social?.website);
  const phoneLink = telHref(shop.contact?.phone);
  const waLink = whatsappHref(shop.contact?.whatsapp);
  const hasCoords =
    typeof shop.location?.lat === "number" && typeof shop.location?.lng === "number";

  const socialLinks = [
    { label: "Facebook", url: shop.social?.facebook },
    { label: "Instagram", url: shop.social?.instagram },
    { label: "TikTok", url: shop.social?.tiktok },
    { label: "Website", url: shop.social?.website },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <Container className="py-8">
        {config.footerVariant === "full" ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {address || locationLink || hasCoords ? (
              <div className="space-y-3">
                <h2 className="text-base font-semibold text-foreground">
                  {lang === "ne" ? "हामीलाई भेट्नुहोस्" : "Visit us"}
                </h2>
                {address ? <p className="text-sm text-muted-foreground">{address}</p> : null}
                {hasCoords ? (
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
                    <iframe
                      title={`${name} map`}
                      loading="lazy"
                      className="h-full w-full border-0"
                      src={`https://maps.google.com/maps?q=${shop.location!.lat},${shop.location!.lng}&z=16&output=embed`}
                    />
                  </div>
                ) : null}
                {locationLink ? (
                  <a
                    href={locationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary-text underline"
                  >
                    {isGeneral ? <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                    <span>{lang === "ne" ? "नक्सामा हेर्नुहोस्" : "Open in maps"}</span>
                  </a>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-6">
              {phoneLink || waLink || shop.contact?.email ? (
                <div className="space-y-2">
                  <h2 className="text-base font-semibold text-foreground">
                    {lang === "ne" ? "सम्पर्क गर्नुहोस्" : "Contact us"}
                  </h2>
                  <ul className="space-y-1 text-sm">
                    {phoneLink ? (
                      <li>
                        <a
                          href={phoneLink}
                          className="inline-flex min-h-11 items-center gap-2 text-foreground underline"
                        >
                          {isGeneral ? (
                            <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : null}
                          <span>{shop.contact?.phone}</span>
                        </a>
                      </li>
                    ) : null}
                    {waLink ? (
                      <li>
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-2 text-foreground underline"
                        >
                          {isGeneral ? <WhatsAppIcon className="h-4 w-4 shrink-0" /> : null}
                          <span>WhatsApp: {shop.contact?.whatsapp}</span>
                        </a>
                      </li>
                    ) : null}
                    {shop.contact?.email ? (
                      <li>
                        <a
                          href={`mailto:${shop.contact.email}`}
                          className="inline-flex min-h-11 items-center gap-2 text-foreground underline"
                        >
                          {isGeneral ? (
                            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : null}
                          <span>{shop.contact.email}</span>
                        </a>
                      </li>
                    ) : null}
                  </ul>
                </div>
              ) : null}

              {shop.googleReviewUrl ? (
                <div>
                  <a
                    href={shop.googleReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    {isGeneral ? <GoogleIcon className="h-4 w-4 shrink-0" /> : null}
                    <span>{lang === "ne" ? "Google मा समीक्षा दिनुहोस्" : "Review us on Google"}</span>
                  </a>
                </div>
              ) : null}

              {socialLinks.length > 0 ? (
                <div className="space-y-2">
                  <h2 className="text-base font-semibold text-foreground">
                    {lang === "ne" ? "हामीलाई फलो गर्नुहोस्" : "Follow us"}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {socialLinks.map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
                      >
                        {isGeneral ? (
                          social.label === "Facebook" ? (
                            <FacebookIcon className="h-4 w-4 shrink-0" />
                          ) : social.label === "Instagram" ? (
                            <InstagramIcon className="h-4 w-4 shrink-0" />
                          ) : social.label === "TikTok" ? (
                            <TikTokIcon className="h-4 w-4 shrink-0" />
                          ) : (
                            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                          )
                        ) : null}
                        <span>{social.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {hours.length > 0 ? <OpeningHoursBlock hours={hours} lang={lang} /> : null}
          </div>
        ) : null}

        {config.footerVariant === "hours" && hours.length > 0 ? (
          <div className="max-w-sm">
            <OpeningHoursBlock hours={hours} lang={lang} />
          </div>
        ) : null}

        <div
          className={`flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between ${
            config.footerVariant !== "compact" ? "mt-8 border-t border-border pt-6" : ""
          }`}
        >
          <p>
            © {year} {name}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {config.footerVariant !== "full" && websiteLink ? (
              <a
                href={websiteLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center font-medium text-primary-text underline"
              >
                {lang === "ne" ? "वेबसाइट हेर्नुहोस्" : "Visit website"}
              </a>
            ) : null}
            <p>Powered by Qevyra</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
