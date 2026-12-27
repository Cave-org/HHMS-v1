import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/types";
import { createMockApis } from "@/lib/api/mock/mock-api";
import type { Scenario } from "@/lib/api/mock/seed";
import { nightsBetween, vacationDatesProblem, vacationFee } from "./vacation";

const rates = { dailyRate: 6_000, weeklyRate: 35_000 };
const period = { name: "Long vacation 2027", opens: "2027-05-29", closes: "2027-08-21", ...rates };

describe("vacation fee", () => {
  it("counts nights, not days", () => {
    expect(nightsBetween("2027-06-01", "2027-06-02")).toBe(1);
    expect(nightsBetween("2027-06-01", "2027-06-15")).toBe(14);
  });

  it("charges whole weeks weekly and the rest daily", () => {
    expect(vacationFee("2027-06-01", "2027-06-04", rates)).toMatchObject({ nights: 3, weeks: 0, days: 3, total: 18_000 });
    expect(vacationFee("2027-06-01", "2027-06-11", rates)).toMatchObject({ nights: 10, weeks: 1, days: 3, total: 53_000 });
  });

  it("never charges more for the leftover days than another week", () => {
    // 6 nights by the day would be GH₵ 360, more than a week's GH₵ 350
    expect(vacationFee("2027-06-01", "2027-06-07", rates).total).toBe(35_000);
    expect(vacationFee("2027-06-01", "2027-06-14", rates).total).toBe(70_000);
  });

  it("keeps dates inside the vacation", () => {
    expect(vacationDatesProblem("2027-06-01", "2027-06-10", period)).toBeNull();
    expect(vacationDatesProblem("2027-05-20", "2027-06-10", period)).toMatch(/inside/);
    expect(vacationDatesProblem("2027-06-10", "2027-06-10", period)).toMatch(/after/);
  });
});

const fixedNow = () => new Date("2026-12-21T12:00:00Z");
const make = (scenario: Scenario = "resident", session: "student" | "staff" = "staff") =>
  createMockApis({ scenario, latencyMs: 0, now: fixedNow, session });

async function expectApiError(promise: Promise<unknown>, code: ApiError["code"]) {
  await expect(promise).rejects.toBeInstanceOf(ApiError);
  await expect(promise).rejects.toMatchObject({ code });
}

const request = { startDate: "2027-06-01", endDate: "2027-06-11", reason: "Internship or work" as const };

describe("vacation stays", () => {
  it("goes all the way: request, accept, pay, check in, check out", async () => {
    const { student, admin } = make();
    const asked = await student.requestVacationStay(request);
    const stay = asked.vacationStays[0];
    expect(stay).toMatchObject({ status: "requested", roomId: "A-204", bedLabel: "Bed 2" });
    expect(stay.fee.total).toBe(53_000);

    await admin.acceptVacationStay({ stayId: stay.id });
    const started = await student.startVacationPayment(stay.id, { method: "Card" });
    expect(started).toMatchObject({ status: "Pending", amount: 53_000, vacationStayId: stay.id });
    const { dashboard } = await student.checkPayment(started.id);
    expect(dashboard.vacationStays[0].status).toBe("paid");
    // A vacation payment doesn't count towards semester fees
    expect(dashboard.billing?.total).toBe(420_000);
    expect(dashboard.payments.filter((p) => p.term === dashboard.billing?.period).reduce((n, p) => n + p.amount, 0)).toBe(240_000);

    await admin.checkInVacationStay(stay.id);
    const done = await admin.checkOutVacationStay(stay.id);
    expect(done.vacationStays.find((v) => v.id === stay.id)?.status).toBe("checked_out");
  });

  it("is only for residents, once at a time, inside the vacation", async () => {
    await expectApiError(make("approved_no_room").student.requestVacationStay(request), "forbidden");
    const { student } = make();
    await expectApiError(student.requestVacationStay({ ...request, startDate: "2027-05-01" }), "validation");
    await expectApiError(student.requestVacationStay({ ...request, endDate: "2027-05-31" }), "validation");
    await student.requestVacationStay(request);
    await expectApiError(student.requestVacationStay(request), "conflict");
  });

  it("lets the office change the dates, and works the fee out again", async () => {
    const { student, admin } = make();
    const stay = (await student.requestVacationStay(request)).vacationStays[0];
    await expectApiError(admin.acceptVacationStay({ stayId: stay.id, startDate: "2027-06-01" }), "validation");
    const snap = await admin.acceptVacationStay({ stayId: stay.id, startDate: "2027-06-01", endDate: "2027-06-08" });
    const changed = snap.vacationStays.find((v) => v.id === stay.id)!;
    expect(changed.fee).toMatchObject({ nights: 7, total: 35_000 });
    expect(changed.requestedDates).toEqual({ startDate: "2027-06-01", endDate: "2027-06-11" });
  });

  it("declines and cancels only with a reason the student sees", async () => {
    const { student, admin } = make();
    const stay = (await student.requestVacationStay(request)).vacationStays[0];
    await expectApiError(admin.declineVacationStay({ stayId: stay.id, reason: "no" }), "validation");
    await admin.declineVacationStay({ stayId: stay.id, reason: "The hall closes for repairs that month." });
    const mine = (await student.getDashboard()).vacationStays[0];
    expect(mine).toMatchObject({ status: "declined", officeNote: "The hall closes for repairs that month." });
    // A declined stay doesn't block a new request
    await expect(student.requestVacationStay(request)).resolves.toBeTruthy();
  });

  it("keeps each step in order", async () => {
    const { admin, student } = make();
    // Kwesi's stay is accepted but unpaid; Kwabena's is paid
    await expectApiError(admin.checkInVacationStay("VAC-112"), "conflict");
    await expectApiError(admin.acceptVacationStay({ stayId: "VAC-112" }), "conflict");
    await expectApiError(admin.checkOutVacationStay("VAC-109"), "conflict");
    const snap = await admin.cancelVacationStay({ stayId: "VAC-109", reason: "Your room needs urgent repairs." });
    expect(snap.vacationStays.find((v) => v.id === "VAC-109")?.updates.at(-1)?.text).toMatch(/refund/);
    // The student can withdraw their own request, but not a paid stay
    const mine = (await student.requestVacationStay(request)).vacationStays[0];
    await expect(student.cancelVacationStay(mine.id)).resolves.toBeTruthy();
  });

  it("keeps other students' stays private", async () => {
    const { student } = make("resident", "student");
    const dash = await student.getDashboard();
    expect(dash.vacationStays).toHaveLength(0);
    await expectApiError(student.cancelVacationStay("VAC-118"), "not_found");
    await expectApiError(make("resident", "student").admin.acceptVacationStay({ stayId: "VAC-118" }), "forbidden");
  });
});
