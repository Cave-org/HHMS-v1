import { describe, expect, it } from "vitest";
import { cedisToPesewas, formatCedis, formatDate, formatShortDate, initials } from "./format";

describe("formatCedis", () => {
  it("formats whole cedis without decimals", () => {
    expect(formatCedis(180_000)).toBe("GH₵ 1,800");
  });
  it("shows pesewas when there are any", () => {
    expect(formatCedis(180_050)).toBe("GH₵ 1,800.50");
  });
  it("handles zero", () => {
    expect(formatCedis(0)).toBe("GH₵ 0");
  });
});

describe("cedisToPesewas", () => {
  it("converts and rounds away float error", () => {
    expect(cedisToPesewas(10.1)).toBe(1010);
    expect(cedisToPesewas(800)).toBe(80_000);
  });
});

describe("dates", () => {
  it("formats date-only strings without shifting the day", () => {
    expect(formatDate("2027-01-15")).toBe("15 Jan 2027");
    expect(formatShortDate("2026-12-14")).toBe("14 Dec");
  });
});

describe("initials", () => {
  it("uses first and last names", () => {
    expect(initials("Ama Serwaa Boateng")).toBe("AB");
    expect(initials("  kofi  ")).toBe("K");
    expect(initials("")).toBe("?");
  });
});
