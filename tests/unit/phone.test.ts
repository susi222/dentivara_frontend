// @vitest-environment node
// The same cases as the backend's tests/phone.test.ts: both copies must agree.
import { describe, expect, it } from "vitest";
import {
  COUNTRIES,
  COUNTRY_REQUIRED,
  countryFromInternational,
  formatAsYouType,
  searchCountries,
  internationalPhone,
  PHONE_DIGITS,
  PHONE_REQUIRED,
  phoneProblem,
  splitPhone,
} from "@/lib/auth/phone";

const message = (country: string, number: string) =>
  phoneProblem(country, number)?.message;

describe("the country code list", () => {
  it("has every country by name with its dialling code", () => {
    expect(COUNTRIES.length).toBeGreaterThan(200);
    expect(COUNTRIES).toContainEqual({
      code: "IN",
      name: "India",
      dial: "+91",
    });
    expect(COUNTRIES).toContainEqual({
      code: "US",
      name: "United States",
      dial: "+1",
    });
    const names = COUNTRIES.map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});

describe("phone numbers by country", () => {
  it.each([
    ["IN", "98765 43210", "+91 98765 43210"],
    ["IN", "9876543210", "+91 98765 43210"],
    ["IN", "098765 43210", "+91 98765 43210"], // with the leading 0 used inside India
    ["IN", "+91 98765 43210", "+91 98765 43210"], // country code typed too
    ["US", "(202) 555-0123", "+1 202 555 0123"],
    ["GB", "07911 123456", "+44 7911 123456"],
    ["AE", "50 123 4567", "+971 50 123 4567"],
    ["PH", "917 123 4567", "+63 917 123 4567"],
    ["CA", "604 555 0123", "+1 604 555 0123"],
  ])("accepts %s %j as %j", (country, number, international) => {
    expect(phoneProblem(country, number)).toBeNull();
    expect(internationalPhone(country, number)).toBe(international);
  });

  it.each([
    ["", "98765 43210", COUNTRY_REQUIRED],
    ["XX", "98765 43210", COUNTRY_REQUIRED],
    ["IN", "", PHONE_REQUIRED],
    ["IN", "   ", PHONE_REQUIRED],
    ["IN", "call me", PHONE_DIGITS],
    ["IN", "98765", "India mobile numbers have 10 digits, e.g. 81234 56789."],
    [
      "IN",
      "98765 43210 1",
      "India mobile numbers have 10 digits, e.g. 81234 56789.",
    ],
    // India: a 10-digit landline or a toll-free number isn't a mobile number.
    [
      "IN",
      "1234567890",
      "Enter a mobile number. That one looks like a landline or service number.",
    ],
    [
      "US",
      "555 0123",
      "United States mobile numbers have 10 digits, e.g. 201 555 0123.",
    ],
    // No US area code starts with 0.
    [
      "US",
      "016 555 0123",
      "That isn't a valid United States mobile number. Check the number (e.g. 201 555 0123).",
    ],
    [
      "AE",
      "50 123 45",
      "United Arab Emirates mobile numbers have 9 digits, e.g. 50 123 4567.",
    ],
    [
      "IN",
      "+1 202 555 0123",
      "This number has a different country code. Choose its country in the list, or leave the code out.",
    ],
  ])("refuses %s %j", (country, number, expected) => {
    expect(message(country, number)).toBe(expected);
    expect(internationalPhone(country, number)).toBeNull();
  });

  it("puts the country problem on the list, number problems on the number box", () => {
    expect(phoneProblem("", "98765 43210")?.field).toBe("phoneCountry");
    expect(phoneProblem("IN", "98765")?.field).toBe("phone");
  });
});

describe("a saved number split back into the two boxes", () => {
  it.each([
    ["+91 98765 43210", { country: "IN", number: "98765 43210" }],
    ["+1 202 555 0123", { country: "US", number: "202 555 0123" }],
    ["+44 7400 123456", { country: "GB", number: "7400 123456" }],
    // Shared dialling codes: the country the number belongs to (Canada shares +1 with the US).
    ["+1 604 555 0123", { country: "CA", number: "604 555 0123" }],
    ["", { country: "", number: "" }],
    [null, { country: "", number: "" }],
    // Saved before the list existed and not a real number: kept whole to fix by hand.
    ["+1 016 8727752", { country: "", number: "+1 016 8727752" }],
  ])("%j", (saved, parts) => {
    expect(splitPhone(saved)).toEqual(parts);
  });
});

describe("typing in the phone box", () => {
  it.each([
    ["IN", "98765", "98765"],
    ["IN", "9876543210", "98765 43210"],
    ["US", "2025550123", "202 555 0123"],
    ["GB", "7400123456", "7400 123456"],
    ["GB", "07400123456", "07400 123456"], // with the UK's leading 0
    ["AE", "501234567", "50 123 4567"],
    ["", "9876543210", "9876543210"], // no country yet: digits as typed
  ])("%s %j is shown as %j", (country, digits, shown) => {
    expect(formatAsYouType(country, digits)).toBe(shown);
  });

  it("a number typed with its + code picks its country", () => {
    expect(countryFromInternational("+91 98765 43210")).toEqual({
      country: "IN",
      digits: "9876543210",
    });
    expect(countryFromInternational("+44 7400 123456")?.country).toBe("GB");
    expect(countryFromInternational("+9")).toBeNull();
  });
});

describe("searching the Country list", () => {
  const names = (query: string, n = 3) =>
    searchCountries(query)
      .slice(0, n)
      .map((c) => c.name);

  it("by name, from the start of the name first", () => {
    expect(names("ind")).toEqual([
      "India",
      "Indonesia",
      "British Indian Ocean Territory",
    ]);
    expect(names("united")).toEqual([
      "United Arab Emirates",
      "United Kingdom",
      "United States",
    ]);
    expect(names("cote")[0]).toBe("Côte d’Ivoire"); // accents don't matter
  });

  it("by two-letter code and by dialling code, the main country first", () => {
    expect(names("us", 1)).toEqual(["United States"]);
    expect(names("+1", 1)).toEqual(["United States"]);
    expect(names("91")).toEqual(["India"]);
    expect(names("+44", 1)).toEqual(["United Kingdom"]);
  });

  it("everything when empty, nothing for nonsense", () => {
    expect(searchCountries("")).toHaveLength(COUNTRIES.length);
    expect(searchCountries("zzzz")).toEqual([]);
  });
});
