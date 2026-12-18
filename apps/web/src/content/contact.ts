export const CONTACT = {
  WHATSAPP: "[WHATSAPP]",
  EMAIL: "[EMAIL]",
  LOCATION: "[LOCATION]",
  HOURS: "[HOURS]",
  DEMO_URL: "[DEMO_URL]",
} as const;

export function getDemoHref(): string {
  const digits = CONTACT.WHATSAPP.replace(/\D/g, "");
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encodeURIComponent("Hi Qevyra, I would like to book a free demo.")}`;
  }
  return "/contact";
}

export function getLiveExampleHref(): string {
  if (CONTACT.DEMO_URL.startsWith("http://") || CONTACT.DEMO_URL.startsWith("https://")) {
    return CONTACT.DEMO_URL;
  }
  return "/contact";
}
