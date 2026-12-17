import { describe, expect, it } from "vitest";
import { fieldErrors } from "./common";
import {
  bookingSchema,
  changePasswordSchema,
  emergencyContactSchema,
  loginSchema,
  paymentSchema,
  reportRequestSchema,
  resetPasswordSchema,
} from "./schemas";
import { DOCUMENT_UPLOAD, PHOTO_UPLOAD, checkUpload } from "./upload";

describe("loginSchema", () => {
  it("normalises an email", () => {
    const r = loginSchema.parse({ identifier: "  Ama@Example.COM ", password: "x" });
    expect(r.identifier).toBe("ama@example.com");
  });
  it("accepts a student ID", () => {
    expect(loginSchema.safeParse({ identifier: "10987654", password: "x" }).success).toBe(true);
  });
  it("rejects anything else", () => {
    expect(loginSchema.safeParse({ identifier: "ama", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ identifier: "1234", password: "x" }).success).toBe(false);
  });
});

describe("paymentSchema", () => {
  const schema = paymentSchema({ balance: 180_000, minimum: 10_000 });

  it("accepts a valid MoMo payment and cleans the number", () => {
    const r = schema.parse({ amount: 80_000, method: "MTN MoMo", phone: "024 000-0000" });
    expect(r.amount).toBe(80_000);
  });
  it("rejects amounts outside the range with a readable message", () => {
    const r = schema.safeParse({ amount: 200_000, method: "Card" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).amount).toBe("Enter an amount between GH₵ 100 and GH₵ 1,800.");
  });
  it("rejects fractional pesewas", () => {
    expect(schema.safeParse({ amount: 100.5, method: "Card" }).success).toBe(false);
  });
  it("needs a phone number for mobile money only", () => {
    expect(schema.safeParse({ amount: 50_000, method: "Telecel Cash" }).success).toBe(false);
    expect(schema.safeParse({ amount: 50_000, method: "Card" }).success).toBe(true);
  });
  it("lets a small remaining balance be paid off", () => {
    const small = paymentSchema({ balance: 5_000, minimum: 10_000 });
    expect(small.safeParse({ amount: 5_000, method: "Card" }).success).toBe(true);
  });
});

describe("reportRequestSchema", () => {
  it("trims and requires a real description", () => {
    expect(reportRequestSchema.safeParse({ category: "Plumbing", title: "  ab ", urgent: false }).success).toBe(false);
  });
  it("rejects control characters", () => {
    const r = reportRequestSchema.safeParse({ category: "Plumbing", title: "Tap\u0000leaks", urgent: false });
    expect(r.success).toBe(false);
  });
  it("rejects unknown categories", () => {
    expect(reportRequestSchema.safeParse({ category: "Roof", title: "Leaking roof", urgent: false }).success).toBe(false);
  });
});

describe("passwords", () => {
  it("requires matching, strong new passwords on reset", () => {
    const base = { token: "a".repeat(24) };
    expect(resetPasswordSchema.safeParse({ ...base, password: "short1", confirm: "short1" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ ...base, password: "longenough", confirm: "longenough" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ ...base, password: "harmony2027", confirm: "harmony2028" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ ...base, password: "harmony2027", confirm: "harmony2027" }).success).toBe(true);
  });
  it("rejects a reset token with odd characters", () => {
    const r = resetPasswordSchema.safeParse({ token: "<script>alert(1)</script>", password: "harmony2027", confirm: "harmony2027" });
    expect(r.success).toBe(false);
  });
  it("won't reuse the current password", () => {
    const r = changePasswordSchema.safeParse({ current: "harmony2027", password: "harmony2027", confirm: "harmony2027" });
    expect(r.success).toBe(false);
  });
});

describe("bookingSchema", () => {
  it("requires agreeing to the rules", () => {
    expect(bookingSchema.safeParse({ roomId: "A-204", bedId: "A-204-b1", agreeToRules: false }).success).toBe(false);
  });
  it("rejects ids with path or script characters", () => {
    expect(bookingSchema.safeParse({ roomId: "../A", bedId: "b1", agreeToRules: true }).success).toBe(false);
  });
});

describe("emergencyContactSchema", () => {
  it("checks Ghana numbers", () => {
    const ok = emergencyContactSchema.safeParse({ name: "Kofi", relationship: "Father", phone: "+233 20 000 0000" });
    expect(ok.success).toBe(true);
    const bad = emergencyContactSchema.safeParse({ name: "Kofi", relationship: "Father", phone: "12345" });
    expect(bad.success).toBe(false);
  });
});

describe("checkUpload", () => {
  const file = (name: string, type: string, size = 1000) => ({ name, type, size });

  it("accepts allowed photos", () => {
    expect(checkUpload(file("tap.jpg", "image/jpeg"), PHOTO_UPLOAD)).toBeNull();
  });
  it("rejects disguised or wrong file types", () => {
    expect(checkUpload(file("tap.jpg.exe", "image/jpeg"), PHOTO_UPLOAD)).not.toBeNull();
    expect(checkUpload(file("tap.svg", "image/svg+xml"), PHOTO_UPLOAD)).not.toBeNull();
    expect(checkUpload(file("id.pdf", "application/pdf"), PHOTO_UPLOAD)).not.toBeNull();
  });
  it("rejects empty and oversized files", () => {
    expect(checkUpload(file("id.pdf", "application/pdf", 0), DOCUMENT_UPLOAD)).toBe("That file is empty.");
    expect(checkUpload(file("id.pdf", "application/pdf", 9 * 1024 * 1024), DOCUMENT_UPLOAD)).toMatch(/too large/);
  });
});
