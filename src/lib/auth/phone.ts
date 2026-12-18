import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  Metadata,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
  type CountryCode,
} from "libphonenumber-js/core";
import examples from "libphonenumber-js/examples.mobile.json";
import metadata from "libphonenumber-js/metadata.max.json";
import { COUNTRY_NAMES } from "./country-names";

/*
 * Phone numbers by country, with Google's phone number rules (libphonenumber): the sign-up
 * form and the profile have a "Country code" list and a box for the number itself. Only mobile
 * numbers are accepted (India: 10 digits starting 6-9; US: 10 digits with a real area code...).
 * The backend checks the same rules (backend/src/auth/phone.ts).
 */

export const PHONE_REQUIRED = "Enter your phone number.";
export const COUNTRY_REQUIRED = "Choose your country.";
export const PHONE_DIGITS = "Use digits only.";
export const PHONE_MAX = 30;

/** A country's name, from the fixed list (the same on the server and in every browser). */
const nameOf = (code: string) => COUNTRY_NAMES[code] ?? code;

/** Every country with its dialling code, by name: "India (+91)". */
export const COUNTRIES: { code: CountryCode; name: string; dial: string }[] =
  // In the fixed list's (alphabetical) order, for the countries the phone rules know.
  Object.entries(COUNTRY_NAMES)
    .filter(([code]) => getCountries(metadata).includes(code as CountryCode))
    .map(([code, name]) => ({
      code: code as CountryCode,
      name,
      dial: `+${getCountryCallingCode(code as CountryCode, metadata)}`,
    }));

export function isCountry(code: string): code is CountryCode {
  return COUNTRIES.some((c) => c.code === code);
}

const digitsOf = (value: string) => value.replace(/\D/g, "");

/** How many digits a mobile number has there (without the country code or a leading 0). */
function mobileLengths(country: CountryCode): number[] {
  const plan = new Metadata(metadata);
  plan.selectNumberingPlan(country);
  // type() is in the library but missing from its type definitions.
  const mobile = (
    plan as unknown as {
      type(kind: "MOBILE"): { possibleLengths(): number[] } | undefined;
    }
  ).type("MOBILE");
  return mobile?.possibleLengths() ?? [];
}

/** "10", "9 or 10". */
const inWords = (lengths: number[]) =>
  lengths.length === 1
    ? String(lengths[0])
    : `${lengths.slice(0, -1).join(", ")} or ${lengths.at(-1)}`;

/** A made-up mobile number there, written without the country code: "81234 56789". */
export function exampleNumber(country: CountryCode): string | null {
  const example = getExampleNumber(country, examples, metadata);
  return example ? withoutCode(example.formatInternational()) : null;
}

const withoutCode = (international: string) =>
  international.replace(/^\+\d+\s*/, "");

/**
 * What's wrong with a phone number for this country, or null when it's a valid mobile number.
 * `number` is what was typed in the number box (the country code may be typed too).
 */
export function phoneProblem(
  country: string | undefined,
  number: string | undefined,
): { field: "phoneCountry" | "phone"; message: string } | null {
  const typed = (number ?? "").trim();
  if (!country || !isCountry(country)) {
    return { field: "phoneCountry", message: COUNTRY_REQUIRED };
  }
  if (!typed) return { field: "phone", message: PHONE_REQUIRED };
  if (typed.length > PHONE_MAX) {
    return { field: "phone", message: "Phone number is too long." };
  }
  if (!/^\+?[\d\s().-]+$/.test(typed)) {
    return { field: "phone", message: PHONE_DIGITS };
  }
  const code = getCountryCallingCode(country, metadata);
  const name = nameOf(country);
  if (typed.startsWith("+") && !digitsOf(typed).startsWith(code)) {
    return {
      field: "phone",
      message: `This number has a different country code. Choose its country in the list, or leave the code out.`,
    };
  }
  const lengths = mobileLengths(country);
  const example = exampleNumber(country);
  const eg = example ? `, e.g. ${example}` : "";
  const invalid = `That isn't a valid ${name} mobile number. Check the number${example ? ` (e.g. ${example})` : ""}.`;
  const parsed = parsePhoneNumberFromString(typed, country, metadata);
  if (!parsed || !parsed.isValid()) {
    // Too few or too many digits for a mobile number there: say how many it needs.
    const count = parsed
      ? parsed.nationalNumber.length
      : digitsOf(typed).length;
    const wrongLength =
      validatePhoneNumberLength(typed, country, metadata) !== undefined ||
      (lengths.length > 0 && !lengths.includes(count));
    return {
      field: "phone",
      message:
        wrongLength && lengths.length > 0
          ? `${name} mobile numbers have ${inWords(lengths)} digits${eg}.`
          : invalid,
    };
  }
  const type = parsed.getType();
  if (type && type !== "MOBILE" && type !== "FIXED_LINE_OR_MOBILE") {
    return {
      field: "phone",
      message:
        "Enter a mobile number. That one looks like a landline or service number.",
    };
  }
  return null;
}

/** The number as stored and sent to the server: "+91 98765 43210" (null if it isn't valid). */
export function internationalPhone(
  country: string | undefined,
  number: string | undefined,
): string | null {
  if (phoneProblem(country, number)) return null;
  return parsePhoneNumberFromString(
    (number ?? "").trim(),
    country as CountryCode,
    metadata,
  )!.formatInternational();
}

/**
 * A saved number split back into the two boxes: { country: "IN", number: "98765 43210" }.
 * Numbers saved before the country list existed may not parse: then the number is kept whole.
 */
export function splitPhone(saved: string | null | undefined): {
  country: string;
  number: string;
} {
  const text = (saved ?? "").trim();
  if (!text) return { country: "", number: "" };
  const parsed = parsePhoneNumberFromString(text, metadata);
  if (!parsed?.country) return { country: "", number: text };
  return {
    country: parsed.country,
    number: withoutCode(parsed.formatInternational()),
  };
}

/** The flag picture for a country (from public/flags, so nothing loads from elsewhere). */
export const flagUrl = (country: string) => `/flags/${country}.svg`;

/**
 * Formats digits as they are typed, the way the country writes numbers: "9876543210" →
 * "98765 43210" for India, "2025550123" → "(202) 555-0123" for the US.
 */
export function formatAsYouType(country: string, digits: string): string {
  if (!isCountry(country) || !digits) return digits;
  // Typed with the leading 0 used inside the country: format it the national way.
  if (digits.startsWith("0")) {
    return new AsYouType(country, metadata).input(digits);
  }
  // Otherwise as in the international form, without the code: "+44 7400 123456" → "7400 123456".
  const code = getCountryCallingCode(country, metadata);
  return withoutCode(
    new AsYouType(country, metadata).input(`+${code}${digits}`),
  );
}

/**
 * The country a number typed with its "+" code belongs to, and the rest of the number:
 * "+91 98765 43210" → { country: "IN", digits: "9876543210" }. Null when it can't tell yet.
 */
export function countryFromInternational(
  text: string,
): { country: CountryCode; digits: string } | null {
  const parsed = parsePhoneNumberFromString(text, metadata);
  if (!parsed?.country || !isCountry(parsed.country)) return null;
  return { country: parsed.country, digits: parsed.nationalNumber };
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Countries matching a search: by name ("ind", "united"), letters ("in", "us") or code ("+91", "91"). */
export function searchCountries(query: string) {
  const q = fold(query.trim());
  if (!q) return COUNTRIES;
  const code = q.replace(/^\+/, "");
  // A dialling code ("+1", "91"): that code first, its main country at the top (the US for +1).
  if (/^\d+$/.test(code)) {
    const main = (
      metadata as unknown as { country_calling_codes: Record<string, string[]> }
    ).country_calling_codes[code]?.[0];
    const exact = COUNTRIES.filter((c) => c.dial === `+${code}`).sort(
      (a, b) => Number(b.code === main) - Number(a.code === main),
    );
    const longer = COUNTRIES.filter(
      (c) => c.dial !== `+${code}` && c.dial.slice(1).startsWith(code),
    );
    return [...exact, ...longer];
  }
  // Letters: the two-letter code ("us"), then names starting with it, then names containing it.
  const byCode = COUNTRIES.filter((c) => c.code.toLowerCase() === q);
  const starts = COUNTRIES.filter(
    (c) => !byCode.includes(c) && fold(c.name).startsWith(q),
  );
  const contains = COUNTRIES.filter(
    (c) =>
      !byCode.includes(c) && !starts.includes(c) && fold(c.name).includes(q),
  );
  return [...byCode, ...starts, ...contains];
}
