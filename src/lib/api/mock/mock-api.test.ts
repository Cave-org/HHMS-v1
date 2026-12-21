import { describe, expect, it } from "vitest";
import { ApiError } from "../types";
import { MOCK_DECLINED_PHONE, MOCK_EXPIRED_RESET_TOKEN, MOCK_WRONG_PASSWORD, createMockApis } from "./mock-api";
import type { StudentApi } from "../types";
import type { PaymentInput } from "@/lib/validation/schemas";

/** Start a payment and keep checking until the mock provider settles it. */
async function payAndSettle(student: StudentApi, input: PaymentInput) {
  const started = await student.startPayment(input);
  for (let i = 0; i < 5; i++) {
    const result = await student.checkPayment(started.id);
    if (result.payment.status !== "Pending") return result;
  }
  throw new Error("payment never settled");
}
import type { Scenario } from "./seed";

const fixedNow = () => new Date("2026-12-17T12:00:00Z");
const make = (scenario: Scenario = "resident") =>
  createMockApis({ scenario, latencyMs: 0, now: fixedNow });

async function expectApiError(promise: Promise<unknown>, code: ApiError["code"]) {
  await expect(promise).rejects.toBeInstanceOf(ApiError);
  await expect(promise).rejects.toMatchObject({ code });
}

describe("dashboard snapshot", () => {
  it("returns copies, never the adapter's own state", async () => {
    const { student } = make();
    const a = await student.getDashboard();
    a.payments.length = 0;
    a.student.fullName = "Changed";
    const b = await student.getDashboard();
    expect(b.payments.length).toBeGreaterThan(0);
    expect(b.student.fullName).toBe("Ama Serwaa Boateng");
  });
});

describe("booking flow", () => {
  it("books a bed, holds it, then confirms after the deposit", async () => {
    const { student } = make("approved_no_room");
    const rooms = await student.listRooms();
    const room = rooms.find((r) => r.beds.some((b) => b.available))!;
    const bed = room.beds.find((b) => b.available)!;

    const booked = await student.createBooking({ roomId: room.id, bedId: bed.id, agreeToRules: true });
    expect(booked.booking?.status).toBe("awaiting_payment");
    expect(booked.booking?.holdUntil).toBe("2026-12-20");
    expect(booked.room).toBeNull();

    // The bed is no longer offered to others
    const after = await student.listRooms();
    expect(after.find((r) => r.id === room.id)!.beds.find((b) => b.id === bed.id)!.available).toBe(false);

    const { dashboard: paid } = await payAndSettle(student, { amount: booked.booking!.deposit, method: "Card" });
    expect(paid.booking?.status).toBe("confirmed");
    expect(paid.room?.roomId).toBe(room.id);
  });

  it("refuses a payment below the deposit while awaiting payment", async () => {
    const { student } = make("awaiting_payment");
    await expectApiError(student.startPayment({ amount: 10_000, method: "Card" }), "validation");
  });

  it("refuses a taken bed and a second booking", async () => {
    const { student } = make("approved_no_room");
    await expectApiError(student.createBooking({ roomId: "A-204", bedId: "A-204-b1", agreeToRules: true }), "conflict");
    await student.createBooking({ roomId: "C-305", bedId: "C-305-b2", agreeToRules: true });
    await expectApiError(student.createBooking({ roomId: "C-305", bedId: "C-305-b4", agreeToRules: true }), "conflict");
  });

  it("frees the bed when an unpaid booking is cancelled", async () => {
    const { student } = make("awaiting_payment");
    const snap = await student.cancelBooking();
    expect(snap.booking).toBeNull();
    const rooms = await student.listRooms();
    expect(rooms.find((r) => r.id === "A-210")!.beds[1].available).toBe(true);
  });

  it("blocks students who aren't approved yet", async () => {
    const { student } = make("pending_review");
    await expectApiError(student.createBooking({ roomId: "C-305", bedId: "C-305-b2", agreeToRules: true }), "forbidden");
  });
});

describe("payments", () => {
  it("never accepts more than the balance", async () => {
    const { student } = make();
    await expectApiError(student.startPayment({ amount: 180_001, method: "Card" }), "validation");
    const { dashboard } = await payAndSettle(student, { amount: 180_000, method: "Card" });
    expect(dashboard.payments[0].amount).toBe(180_000);
    await expectApiError(student.startPayment({ amount: 10_000, method: "Card" }), "conflict");
  });

  it("counts nothing as paid until the provider confirms it", async () => {
    const { student } = make("awaiting_payment");
    const started = await student.startPayment({ amount: 100_000, method: "MTN MoMo", phone: "0240000000" });
    expect(started.status).toBe("Pending");
    const first = await student.checkPayment(started.id);
    expect(first.payment.status).toBe("Pending");
    expect(first.dashboard.booking?.status).toBe("awaiting_payment");
    // Only one payment at a time
    await expectApiError(student.startPayment({ amount: 100_000, method: "Card" }), "conflict");
    const second = await student.checkPayment(started.id);
    expect(second.payment.status).toBe("Successful");
    expect(second.dashboard.booking?.status).toBe("confirmed");
  });

  it("reports a declined payment and lets the student try again", async () => {
    const { student } = make("awaiting_payment");
    const { payment, dashboard } = await payAndSettle(student, { amount: 100_000, method: "MTN MoMo", phone: MOCK_DECLINED_PHONE });
    expect(payment.status).toBe("Failed");
    expect(payment.failureReason).toBeTruthy();
    expect(dashboard.booking?.status).toBe("awaiting_payment");
    const retry = await payAndSettle(student, { amount: 100_000, method: "Card" });
    expect(retry.payment.status).toBe("Successful");
  });
});

describe("maintenance requests", () => {
  it("validates and stores a new request", async () => {
    const { student } = make();
    const r = await student.createRequest({ category: "Plumbing", title: "  Shower is cold  ", urgent: true }, null);
    expect(r.title).toBe("Shower is cold");
    expect(r.status).toBe("open");
  });

  it("only cancels requests nobody has started on", async () => {
    const { student } = make();
    const cancelled = await student.cancelRequest("REQ-110");
    expect(cancelled.status).toBe("cancelled");
    await expectApiError(student.cancelRequest("REQ-104"), "conflict");
  });

  it("reopens a fixed request the student says still isn't working", async () => {
    const { student } = make();
    const r = await student.confirmRequestFixed("REQ-097", false);
    expect(r.status).toBe("open");
  });

  it("needs a room before reporting problems", async () => {
    const { student } = make("approved_no_room");
    await expectApiError(student.createRequest({ category: "Other", title: "Something", urgent: false }, null), "forbidden");
  });
});

describe("auth", () => {
  it("gives the same error for any wrong login, then rate-limits", async () => {
    const { auth } = make();
    for (let i = 0; i < 5; i++) {
      await expectApiError(auth.login({ identifier: "ama@example.com", password: MOCK_WRONG_PASSWORD }), "unauthorized");
    }
    await expectApiError(auth.login({ identifier: "ama@example.com", password: "harmony2027" }), "rate_limited");
  });

  it("answers password reset requests the same way for any email", async () => {
    const { auth } = make();
    await expect(auth.requestPasswordReset({ email: "nobody@example.com" })).resolves.toBeUndefined();
  });

  it("rejects an expired reset link", async () => {
    const { auth } = make();
    await expectApiError(
      auth.resetPassword({ token: MOCK_EXPIRED_RESET_TOKEN, password: "harmony2027", confirm: "harmony2027" }),
      "conflict",
    );
  });
});
