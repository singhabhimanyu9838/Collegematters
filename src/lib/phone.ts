import {
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from "libphonenumber-js";

export const DEFAULT_COUNTRY = "IN";

export interface CountryOption {
  iso: string;
  dialCode: string;
}

/** Every supported country with its dial code, India first. */
export function countryOptions(): CountryOption[] {
  const all = getCountries().map((iso) => ({ iso, dialCode: `+${getCountryCallingCode(iso)}` }));
  const rest = all
    .filter((c) => c.iso !== DEFAULT_COUNTRY)
    .toSorted((a, b) => a.iso.localeCompare(b.iso));
  const india = all.filter((c) => c.iso === DEFAULT_COUNTRY);
  return [...india, ...rest];
}

export interface NormalizedPhone {
  /** Full international number, e.g. +919876543210. */
  e164: string;
  /** Dial code, e.g. +91. */
  countryCode: string;
}

/**
 * Validates a WhatsApp number typed with a chosen country and returns it in
 * international form, or null when it is not a valid number for that country.
 */
export function normalizePhone(countryIso: string, input: string): NormalizedPhone | null {
  if (!isSupportedCountry(countryIso)) return null;
  const parsed = parsePhoneNumberFromString(input, countryIso);
  if (!parsed || !parsed.isValid()) return null;
  // WhatsApp runs on mobile numbers; Indian mobiles are 10 digits starting 6 to 9.
  if (parsed.country === "IN" && !/^[6-9]\d{9}$/.test(parsed.nationalNumber)) return null;
  return { e164: parsed.number, countryCode: `+${parsed.countryCallingCode}` };
}
