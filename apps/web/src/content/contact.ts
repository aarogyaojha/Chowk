export const CONTACT = {
  WHATSAPP: "[WHATSAPP]",
  EMAIL: "[EMAIL]",
  LOCATION: "[LOCATION]",
} as const;

export function getDemoHref(): string {
  const digits = CONTACT.WHATSAPP.replace(/\D/g, "");
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encodeURIComponent("Hi Qevyra, I would like to book a free demo.")}`;
  }
  return "/contact";
}
