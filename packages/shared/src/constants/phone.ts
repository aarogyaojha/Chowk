const E164_REGEX = /^\+[1-9]\d{6,14}$/;
const NEPAL_NATIONAL_REGEX = /^[1-9]\d{7,9}$/;
const DEFAULT_COUNTRY_CODE = "977";

export function normalizePhone(input: string): string | null {
  const cleaned = input.trim().replace(/[\s\-().]/g, "");
  if (!cleaned) return null;

  if (cleaned.startsWith("+")) {
    if (!E164_REGEX.test(cleaned)) return null;
    if (cleaned.startsWith(`+${DEFAULT_COUNTRY_CODE}`)) {
      const national = cleaned.slice(DEFAULT_COUNTRY_CODE.length + 1);
      return NEPAL_NATIONAL_REGEX.test(national) ? cleaned : null;
    }
    return cleaned;
  }

  if (cleaned.startsWith("00")) {
    const plusForm = `+${cleaned.slice(2)}`;
    return E164_REGEX.test(plusForm) ? plusForm : null;
  }

  if (cleaned.startsWith(DEFAULT_COUNTRY_CODE) && cleaned.length >= 11 && cleaned.length <= 13) {
    const national = cleaned.slice(DEFAULT_COUNTRY_CODE.length);
    return NEPAL_NATIONAL_REGEX.test(national) ? `+${cleaned}` : null;
  }

  const national = cleaned.startsWith("0") ? cleaned.slice(1) : cleaned;
  if (!NEPAL_NATIONAL_REGEX.test(national)) return null;
  return `+${DEFAULT_COUNTRY_CODE}${national}`;
}
