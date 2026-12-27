import { describe, expect, it } from "vitest";
import { createMockApis } from "@/lib/api/mock/mock-api";
import { groupByDate, monthGrid, officeEvents, studentKeyDates } from "./calendar";

describe("month grid", () => {
  it("starts weeks on Monday and pads with the next and previous months", () => {
    // January 2027 starts on a Friday
    const weeks = monthGrid(2027, 0);
    expect(weeks[0].map((d) => d.date)).toEqual([
      "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03",
    ]);
    expect(weeks[0][3].inMonth).toBe(false);
    expect(weeks[0][4].inMonth).toBe(true);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks.at(-1)!.at(-1)!.date).toBe("2027-01-31");
  });

  it("handles a month that starts on a Monday", () => {
    // February 2027 starts on a Monday and has exactly 4 weeks
    const weeks = monthGrid(2027, 1);
    expect(weeks).toHaveLength(4);
    expect(weeks[0][0]).toEqual({ date: "2027-02-01", inMonth: true });
  });
});

describe("calendar events", () => {
  const apis = () => createMockApis({ latencyMs: 0, session: "staff", now: () => new Date("2026-12-21T12:00:00Z") });

  it("puts fees, holds, vacation stays, repairs and dated notices on the office calendar", async () => {
    const events = officeEvents(await apis().admin.getSnapshot());
    const kinds = new Set(events.map((e) => e.kind));
    expect([...kinds].sort()).toEqual(["arrival", "departure", "fees", "hold", "notice", "repair", "vacation"]);
    const day = groupByDate(events);
    expect(day.get("2027-01-15")?.some((e) => e.kind === "fees")).toBe(true);
    expect(day.get("2027-01-09")?.[0].title).toBe("Pest control in all rooms");
    // A requested (not yet accepted) stay isn't on the calendar
    expect(events.some((e) => e.title.includes("Efua Mensah") && e.kind === "arrival")).toBe(false);
    // Sorted soonest first
    expect(events.map((e) => e.date)).toEqual([...events.map((e) => e.date)].sort());
  });

  it("gives a student only their own upcoming dates", async () => {
    const dash = await createMockApis({ latencyMs: 0, scenario: "awaiting_payment" }).student.getDashboard();
    const dates = studentKeyDates(dash, "2026-12-16");
    expect(dates.slice(0, 2).map((e) => [e.date, e.kind])).toEqual([
      ["2026-12-18", "notice"],
      ["2026-12-19", "hold"],
    ]);
    expect(dates.some((e) => e.kind === "fees")).toBe(true);
    expect(dates.every((e) => e.date >= "2026-12-16")).toBe(true);
    expect(dates.some((e) => e.title.includes("Kwabena"))).toBe(false);
  });

  it("drops past dates and anything already paid", async () => {
    const dash = await createMockApis({ latencyMs: 0 }).student.getDashboard();
    const dates = studentKeyDates(dash, "2026-12-26");
    expect(dates.map((e) => e.title)).toEqual(["Pest control in all rooms", "Semester fees due"]);
  });
});
