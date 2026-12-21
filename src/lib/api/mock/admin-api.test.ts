import { describe, expect, it } from "vitest";
import { ApiError } from "../types";
import { createMockApis } from "./mock-api";
import type { Scenario } from "./seed";

const fixedNow = () => new Date("2026-12-21T12:00:00Z");
const make = (scenario: Scenario = "resident") =>
  createMockApis({ scenario, latencyMs: 0, now: fixedNow });

async function expectApiError(promise: Promise<unknown>, code: ApiError["code"]) {
  await expect(promise).rejects.toBeInstanceOf(ApiError);
  await expect(promise).rejects.toMatchObject({ code });
}

describe("office snapshot", () => {
  it("returns copies and shows the whole hall", async () => {
    const { admin } = make();
    const a = await admin.getSnapshot();
    expect(a.students.length).toBe(10);
    a.students.length = 0;
    expect((await admin.getSnapshot()).students.length).toBe(10);
  });

  it("works out bed states from bookings", async () => {
    const { admin } = make();
    const rooms = (await admin.getSnapshot()).rooms;
    const c305 = rooms.find((r) => r.id === "C-305")!;
    expect(c305.beds.map((b) => b.state)).toEqual(["occupied", "free", "held", "free"]);
    expect(c305.beds[0].occupant?.name).toBe("Kwabena Darko");
  });
});

describe("applications", () => {
  it("approving a student lets them book on their own dashboard", async () => {
    const { admin, student } = make("pending_review");
    await expectApiError(
      student.createBooking({ roomId: "C-305", bedId: "C-305-b2", agreeToRules: true }),
      "forbidden",
    );
    const snap = await admin.approveStudent("stu_01");
    expect(snap.students.find((s) => s.id === "stu_01")!.status).toBe("approved");
    const booked = await student.createBooking({ roomId: "C-305", bedId: "C-305-b2", agreeToRules: true });
    expect(booked.booking?.status).toBe("awaiting_payment");
  });

  it("sends a note back to the student", async () => {
    const { admin, student } = make("pending_review");
    await admin.requestStudentChanges({ studentId: "stu_01", note: "Please upload the front of your card." });
    const me = (await student.getDashboard()).student;
    expect(me.status).toBe("action_required");
    expect(me.statusNote).toBe("Please upload the front of your card.");
  });

  it("won't approve without a valid ID, or twice", async () => {
    const { admin } = make();
    await expectApiError(admin.approveStudent("stu_09"), "conflict");
    await expectApiError(admin.approveStudent("stu_01"), "conflict");
    await expectApiError(admin.approveStudent("stu_99"), "not_found");
  });

  it("rejects a note that's too short", async () => {
    const { admin } = make("pending_review");
    await expectApiError(admin.requestStudentChanges({ studentId: "stu_01", note: "no" }), "validation");
  });
});

describe("rooms and beds", () => {
  it("takes a free bed off the market, and students stop seeing it", async () => {
    const { admin, student } = make("approved_no_room");
    await admin.setBedService({ roomId: "B-112", bedId: "B-112-b1", inService: false });
    const rooms = await student.listRooms();
    expect(rooms.find((r) => r.id === "B-112")!.beds[0].available).toBe(false);
    await expectApiError(
      student.createBooking({ roomId: "B-112", bedId: "B-112-b1", agreeToRules: true }),
      "conflict",
    );
  });

  it("won't take an occupied bed out of service", async () => {
    const { admin } = make();
    await expectApiError(admin.setBedService({ roomId: "D-118", bedId: "D-118-b1", inService: false }), "conflict");
  });

  it("adds a room with the right number of beds", async () => {
    const { admin } = make();
    const snap = await admin.createRoom({
      id: "b-120",
      floor: "First floor",
      type: "4-in-a-room",
      pricePerSemester: 300_000,
      amenities: ["Wi-Fi"],
    });
    const room = snap.rooms.find((r) => r.id === "B-120")!;
    expect(room.block).toBe("B");
    expect(room.beds).toHaveLength(4);
    await expectApiError(
      admin.createRoom({ id: "B-120", floor: "First floor", type: "Single", pricePerSemester: 300_000, amenities: [] }),
      "conflict",
    );
  });
});

describe("bookings", () => {
  it("extends a hold from its current end date", async () => {
    const { admin } = make();
    const snap = await admin.extendHold({ bookingId: "BKG-2295", days: 2 });
    expect(snap.bookings.find((b) => b.id === "BKG-2295")!.holdUntil).toBe("2026-12-23");
  });

  it("releases an unpaid booking and frees the bed, but never a paid one", async () => {
    const { admin } = make();
    const snap = await admin.releaseBooking("BKG-2295");
    expect(snap.bookings.find((b) => b.id === "BKG-2295")).toBeUndefined();
    expect(snap.rooms.find((r) => r.id === "C-305")!.beds[2].state).toBe("free");
    await expectApiError(admin.releaseBooking("BKG-2150"), "conflict");
  });
});

describe("payments", () => {
  it("sends one reminder a day, only to students who owe", async () => {
    const { admin } = make();
    const snap = await admin.sendPaymentReminder("stu_04");
    expect(snap.students.find((s) => s.id === "stu_04")!.remindedAt).toBe("2026-12-21T12:00:00.000Z");
    await expectApiError(admin.sendPaymentReminder("stu_04"), "rate_limited");
    await expectApiError(admin.sendPaymentReminder("stu_03"), "conflict");
  });
});

describe("maintenance requests", () => {
  it("assigning starts the work and the student sees who", async () => {
    const { admin, student } = make();
    await admin.assignRequest({ requestId: "REQ-110", staffId: "stf_mensah" });
    const r = (await student.getDashboard()).requests.find((x) => x.id === "REQ-110")!;
    expect(r.status).toBe("in_progress");
    expect(r.assignee).toBe("Mensah");
    expect(r.updates.at(-1)?.text).toBe("Assigned to Mensah (Carpentry).");
  });

  it("needs a note to mark a request fixed, then the student can confirm", async () => {
    const { admin, student } = make();
    await expectApiError(admin.updateRequest({ requestId: "REQ-104", status: "resolved" }), "validation");
    await admin.updateRequest({ requestId: "REQ-104", status: "resolved", note: "Washer replaced." });
    const r = await student.confirmRequestFixed("REQ-104", true);
    expect(r.studentConfirmed).toBe(true);
  });

  it("won't update an unassigned or closed request", async () => {
    const { admin } = make();
    await expectApiError(admin.updateRequest({ requestId: "REQ-110", status: "in_progress" }), "conflict");
    await expectApiError(admin.assignRequest({ requestId: "REQ-097", staffId: "stf_kojo" }), "conflict");
  });
});

describe("notices", () => {
  it("posts a notice students see as unread, and removes it", async () => {
    const { admin, student } = make();
    const snap = await admin.createNotice({ title: "Pest control", body: "Rooms will be sprayed on Monday.", tag: "Maintenance" });
    const posted = snap.notices[0];
    expect(posted.readCount).toBe(0);
    const mine = (await student.getDashboard()).notices.find((n) => n.id === posted.id)!;
    expect(mine.unread).toBe(true);
    await student.markNoticesRead([posted.id]);
    expect((await admin.getSnapshot()).notices[0].readCount).toBe(1);
    await admin.deleteNotice(posted.id);
    expect((await student.getDashboard()).notices.some((n) => n.id === posted.id)).toBe(false);
  });
});

describe("staff sign-in", () => {
  it("tells the app whether a student or staff member signed in", async () => {
    const { auth } = make();
    await expect(auth.login({ identifier: "office@harmony.example", password: "x" })).resolves.toEqual({ role: "staff" });
    await expect(auth.login({ identifier: "10987654", password: "x" })).resolves.toEqual({ role: "student" });
  });
});
