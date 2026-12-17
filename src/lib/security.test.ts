import { describe, expect, it } from "vitest";
import { safeFilename, safeInternalPath } from "./security";

describe("safeInternalPath (open-redirect protection)", () => {
  it("keeps paths inside the app", () => {
    expect(safeInternalPath("/dashboard/payments")).toBe("/dashboard/payments");
    expect(safeInternalPath("/dashboard/book?room=A-204")).toBe("/dashboard/book?room=A-204");
  });
  it("rejects other sites and tricks", () => {
    for (const bad of [
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "javascript:alert(1)",
      "dashboard",
      "",
      null,
      undefined,
    ]) {
      expect(safeInternalPath(bad)).toBe("/dashboard");
    }
  });
});

describe("safeFilename", () => {
  it("strips path separators and odd characters", () => {
    expect(safeFilename("../../etc/passwd")).toBe("etc-passwd");
    expect(safeFilename("Harmony receipt <PAY-1>.txt")).toBe("Harmony-receipt-PAY-1-.txt");
  });
  it("falls back when nothing is left", () => {
    expect(safeFilename("///", "receipt")).toBe("receipt");
  });
});
