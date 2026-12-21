/**
 * In-memory adapters that behave like the real backend should: they validate
 * every input with the shared schemas, enforce business rules, never hand out
 * references to their own state, and fail with `ApiError`s.
 *
 * The student, office and auth adapters share one database (see `db.ts`), so
 * a change on one side shows on the other. Use them to build and test screens
 * before the backend exists. Change the preview scenario from the dev switcher
 * on the student dashboard (development only).
 */

import type { z } from "zod";
import type { Booking, MaintenanceRequest, Payment, Student } from "@/lib/domain/types";
import {
  assignRequestSchema,
  bedServiceSchema,
  bookingSchema,
  changePasswordSchema,
  contactDetailsSchema,
  createRoomSchema,
  emergencyContactSchema,
  extendHoldSchema,
  forgotPasswordSchema,
  loginSchema,
  noticeSchema,
  notificationPreferencesSchema,
  paymentSchema,
  reportRequestSchema,
  requestChangesSchema,
  requestUpdateSchema,
  resetPasswordSchema,
} from "@/lib/validation/schemas";
import { DOCUMENT_UPLOAD, PHOTO_UPLOAD, checkUpload } from "@/lib/validation/upload";
import { ApiError, type AdminApi, type AuthApi, type StudentApi } from "../types";
import {
  BOOKING_DEPOSIT,
  HOLD_DAYS,
  MIN_PART_PAYMENT,
  adminSnapshot,
  balanceOf,
  bedHolder,
  billingFor,
  dashboardSnapshot,
  findRoom,
  findStudent,
  roomListings,
  type DbStudent,
  type MockDb,
} from "./db";
import { seedDb, type Scenario } from "./seed";

export type MockOptions = {
  scenario?: Scenario;
  /** Simulated network delay in ms. Tests pass 0. */
  latencyMs?: number;
  /** Clock, so tests can pin dates. */
  now?: () => Date;
};

export type MockApis = { student: StudentApi; admin: AdminApi; auth: AuthApi };

/** Passwords the mock treats as wrong, so the error states can be tried. */
export const MOCK_WRONG_PASSWORD = "incorrect";
export const MOCK_EXPIRED_RESET_TOKEN = "expired-reset-token-0000";
/** In the mock, anyone signing in with an email at this domain is hall staff. */
export const MOCK_STAFF_DOMAIN = "@harmony.example";
const MAX_FAILED_LOGINS = 5;
/** Don't nag: one payment reminder per student per day. */
const REMINDER_GAP_MS = 24 * 60 * 60 * 1000;

export function createMockApis(options: MockOptions = {}): MockApis {
  const latencyMs = options.latencyMs ?? 500;
  const now = options.now ?? (() => new Date());
  const db: MockDb = seedDb(options.scenario ?? "resident");
  let failedLogins = 0;
  let counter = 0;

  const wait = () => (latencyMs > 0 ? new Promise((r) => setTimeout(r, latencyMs)) : Promise.resolve());
  const today = () => now().toISOString().slice(0, 10);
  const timestamp = () => now().toISOString();
  const newId = (prefix: string) => `${prefix}-${3000 + ++counter}`;

  /** Parse like a server would: invalid input becomes a `validation` error. */
  function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
    const result = schema.safeParse(input);
    if (!result.success) throw new ApiError("validation", result.error.issues[0]?.message ?? "Check your details.");
    return result.data;
  }

  /* ---------- Shared helpers ---------- */

  function me(): DbStudent {
    const s = findStudent(db, db.currentStudentId);
    if (!s) throw new ApiError("unauthorized", "Please log in again.");
    return s;
  }

  function studentById(id: string): DbStudent {
    const s = findStudent(db, id);
    if (!s) throw new ApiError("not_found", "We couldn't find that student.");
    return s;
  }

  /** The student who holds a booking, and the booking itself. */
  function bookingById(id: string): { s: DbStudent; booking: Booking } {
    const s = db.students.find((x) => x.booking?.id === id);
    if (!s?.booking) throw new ApiError("not_found", "We couldn't find that booking.");
    return { s, booking: s.booking };
  }

  function requestById(id: string, owner?: DbStudent): MaintenanceRequest {
    const pool = owner ? [owner] : db.students;
    for (const s of pool) {
      const r = s.requests.find((x) => x.id === id);
      if (r) return r;
    }
    throw new ApiError("not_found", "We couldn't find that request.");
  }

  function addDays(isoDate: string, days: number) {
    const d = new Date(`${isoDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  /* ---------- Student side ---------- */

  function requireApproved(s: DbStudent) {
    if (s.student.status !== "approved") {
      throw new ApiError("forbidden", "Your account needs to be approved before you can do this.");
    }
  }

  function updateMe(patch: Partial<Student>): Student {
    const s = me();
    s.student = { ...s.student, ...patch };
    return structuredClone(s.student);
  }

  const student: StudentApi = {
    async getDashboard() {
      await wait();
      return dashboardSnapshot(db, me());
    },

    async listRooms() {
      await wait();
      return roomListings(db);
    },

    async createBooking(input) {
      await wait();
      const s = me();
      requireApproved(s);
      const data = parse(bookingSchema, input);
      if (s.booking) throw new ApiError("conflict", "You already have a booking for this semester.");
      const room = findRoom(db, data.roomId);
      const bed = room?.beds.find((b) => b.id === data.bedId);
      if (!room || !bed) throw new ApiError("not_found", "That room is no longer listed.");
      if (bed.outOfService || bedHolder(db, room.id, bed.id)) {
        throw new ApiError("conflict", "Someone has just taken that bed. Please choose another.");
      }
      s.booking = {
        id: newId("BKG"),
        roomId: room.id,
        bedId: bed.id,
        bedLabel: bed.label,
        period: db.period,
        status: "awaiting_payment",
        createdAt: timestamp(),
        holdUntil: addDays(today(), HOLD_DAYS),
        deposit: BOOKING_DEPOSIT,
      };
      return dashboardSnapshot(db, s);
    },

    async cancelBooking() {
      await wait();
      const s = me();
      if (!s.booking) throw new ApiError("not_found", "You don't have a booking to cancel.");
      if (s.booking.status !== "awaiting_payment") {
        throw new ApiError("conflict", "A paid booking can only be cancelled by the hall office.");
      }
      s.booking = null;
      return dashboardSnapshot(db, s);
    },

    async makePayment(input) {
      await wait();
      const s = me();
      requireApproved(s);
      if (!s.booking || !billingFor(db, s)) throw new ApiError("conflict", "Book a room before paying fees.");
      const balance = balanceOf(db, s);
      if (balance === 0) throw new ApiError("conflict", "You're already fully paid for this semester.");
      const awaitingDeposit = s.booking.status === "awaiting_payment";
      const minimum = awaitingDeposit ? s.booking.deposit : MIN_PART_PAYMENT;
      const data = parse(paymentSchema({ balance, minimum }), input);

      const payment: Payment = {
        id: newId("PAY"),
        date: today(),
        amount: data.amount,
        method: data.method,
        status: "Successful",
        term: db.period,
      };
      s.payments = [payment, ...s.payments];

      if (awaitingDeposit) {
        s.booking = { ...s.booking, status: "confirmed" };
        s.movedInAt = today();
      }
      return dashboardSnapshot(db, s);
    },

    async createRequest(input, photo) {
      await wait();
      const s = me();
      requireApproved(s);
      if (s.booking?.status !== "confirmed") {
        throw new ApiError("forbidden", "You can report problems once you've moved into a room.");
      }
      const data = parse(reportRequestSchema, input);
      if (photo) {
        const problem = checkUpload(photo, PHOTO_UPLOAD);
        if (problem) throw new ApiError("validation", problem);
      }
      const request: MaintenanceRequest = {
        id: newId("REQ"),
        title: data.title,
        category: data.category,
        details: data.details || undefined,
        urgent: data.urgent,
        status: "open",
        createdAt: timestamp(),
        hasPhoto: Boolean(photo),
        studentConfirmed: false,
        updates: [{ at: timestamp(), text: "Request received by the hall office.", by: "office" }],
      };
      s.requests = [request, ...s.requests];
      return structuredClone(request);
    },

    async cancelRequest(requestId) {
      await wait();
      const request = requestById(requestId, me());
      if (request.status !== "open" || request.assignee) {
        throw new ApiError("conflict", "Only requests nobody has started on can be cancelled.");
      }
      request.status = "cancelled";
      request.updates.push({ at: timestamp(), text: "Cancelled by you.", by: "student" });
      return structuredClone(request);
    },

    async confirmRequestFixed(requestId, fixed) {
      await wait();
      const request = requestById(requestId, me());
      if (request.status !== "resolved") throw new ApiError("conflict", "This request isn't marked as fixed yet.");
      if (request.studentConfirmed) throw new ApiError("conflict", "You've already confirmed this one.");
      if (fixed) {
        request.studentConfirmed = true;
        request.updates.push({ at: timestamp(), text: "You confirmed it's fixed. Thank you.", by: "student" });
      } else {
        request.status = "open";
        request.updates.push({ at: timestamp(), text: "You reported it's still not working. Reopened.", by: "student" });
      }
      return structuredClone(request);
    },

    async markNoticesRead(noticeIds) {
      await wait();
      const s = me();
      const known = new Set(db.notices.map((n) => n.id));
      s.readNotices = [...new Set([...s.readNotices, ...noticeIds.filter((id) => known.has(id))])];
    },

    async updateContactDetails(input) {
      await wait();
      return updateMe(parse(contactDetailsSchema, input));
    },

    async updateEmergencyContact(input) {
      await wait();
      return updateMe({ emergencyContact: parse(emergencyContactSchema, input) });
    },

    async updateNotificationPreferences(input) {
      await wait();
      return updateMe({ notifications: parse(notificationPreferencesSchema, input) });
    },

    async uploadStudentId(file) {
      await wait();
      const problem = checkUpload(file, DOCUMENT_UPLOAD);
      if (problem) throw new ApiError("validation", problem);
      return updateMe({
        studentIdDocument: "in_review",
        status: me().student.status === "approved" ? "approved" : "pending_review",
        statusNote: undefined,
      });
    },

    async changePassword(input) {
      await wait();
      const data = parse(changePasswordSchema, input);
      if (data.current === MOCK_WRONG_PASSWORD) {
        throw new ApiError("validation", "Your current password is incorrect.");
      }
    },
  };

  /* ---------- Hall office side ---------- */

  const admin: AdminApi = {
    async getSnapshot() {
      await wait();
      return adminSnapshot(db);
    },

    async approveStudent(studentId) {
      await wait();
      const s = studentById(studentId);
      if (s.student.status === "approved") throw new ApiError("conflict", `${s.student.fullName} is already approved.`);
      if (s.student.studentIdDocument === "missing" || s.student.studentIdDocument === "rejected") {
        throw new ApiError("conflict", "Wait for the student to upload a valid student ID first.");
      }
      s.student = { ...s.student, status: "approved", studentIdDocument: "verified", statusNote: undefined };
      return adminSnapshot(db);
    },

    async requestStudentChanges(input) {
      await wait();
      const data = parse(requestChangesSchema, input);
      const s = studentById(data.studentId);
      if (s.student.status === "approved") {
        throw new ApiError("conflict", "This student is already approved.");
      }
      s.student = { ...s.student, status: "action_required", studentIdDocument: "rejected", statusNote: data.note };
      return adminSnapshot(db);
    },

    async createRoom(input) {
      await wait();
      const data = parse(createRoomSchema, input);
      if (findRoom(db, data.id)) throw new ApiError("conflict", `Room ${data.id} already exists.`);
      const count = data.type === "Single" ? 1 : data.type === "2-in-a-room" ? 2 : 4;
      db.rooms.push({
        id: data.id,
        block: data.id.charAt(0),
        floor: data.floor,
        type: data.type,
        amenities: data.amenities,
        pricePerSemester: data.pricePerSemester,
        beds: Array.from({ length: count }, (_, i) => ({
          id: `${data.id}-b${i + 1}`,
          label: count === 1 ? "The bed" : `Bed ${i + 1}`,
          outOfService: false,
        })),
      });
      db.rooms.sort((a, b) => a.id.localeCompare(b.id));
      return adminSnapshot(db);
    },

    async setBedService(input) {
      await wait();
      const data = parse(bedServiceSchema, input);
      const room = findRoom(db, data.roomId);
      const bed = room?.beds.find((b) => b.id === data.bedId);
      if (!room || !bed) throw new ApiError("not_found", "We couldn't find that bed.");
      if (!data.inService && bedHolder(db, room.id, bed.id)) {
        throw new ApiError("conflict", "Someone is booked into this bed. Move them before taking it out of service.");
      }
      bed.outOfService = !data.inService;
      return adminSnapshot(db);
    },

    async extendHold(input) {
      await wait();
      const data = parse(extendHoldSchema, input);
      const { s, booking } = bookingById(data.bookingId);
      if (booking.status !== "awaiting_payment") {
        throw new ApiError("conflict", "Only unpaid bookings have a hold to extend.");
      }
      const from = booking.holdUntil > today() ? booking.holdUntil : today();
      s.booking = { ...booking, holdUntil: addDays(from, data.days) };
      return adminSnapshot(db);
    },

    async releaseBooking(bookingId) {
      await wait();
      const { s, booking } = bookingById(bookingId);
      if (booking.status !== "awaiting_payment") {
        throw new ApiError("conflict", "This booking is paid. Moving a resident out isn't supported yet.");
      }
      s.booking = null;
      return adminSnapshot(db);
    },

    async sendPaymentReminder(studentId) {
      await wait();
      const s = studentById(studentId);
      if (balanceOf(db, s) === 0) throw new ApiError("conflict", `${s.student.fullName} has nothing left to pay.`);
      if (s.remindedAt && now().getTime() - new Date(s.remindedAt).getTime() < REMINDER_GAP_MS) {
        throw new ApiError("rate_limited", "A reminder already went out in the last 24 hours.");
      }
      s.remindedAt = timestamp();
      return adminSnapshot(db);
    },

    async assignRequest(input) {
      await wait();
      const data = parse(assignRequestSchema, input);
      const request = requestById(data.requestId);
      const member = db.staff.find((m) => m.id === data.staffId);
      if (!member) throw new ApiError("not_found", "We couldn't find that staff member.");
      if (request.status === "resolved" || request.status === "cancelled") {
        throw new ApiError("conflict", "This request is closed.");
      }
      if (request.assignee === member.name) throw new ApiError("conflict", `Already assigned to ${member.name}.`);
      request.assignee = member.name;
      request.status = "in_progress";
      request.updates.push({ at: timestamp(), text: `Assigned to ${member.name} (${member.trade}).`, by: "office" });
      return adminSnapshot(db);
    },

    async updateRequest(input) {
      await wait();
      const data = parse(requestUpdateSchema, input);
      const request = requestById(data.requestId);
      if (request.status === "resolved" || request.status === "cancelled") {
        throw new ApiError("conflict", "This request is closed.");
      }
      if (!request.assignee) throw new ApiError("conflict", "Assign someone before updating the request.");
      request.status = data.status;
      const text =
        data.note || (data.status === "in_progress" ? "Work has started." : "Marked as fixed.");
      request.updates.push({ at: timestamp(), text, by: "staff" });
      return adminSnapshot(db);
    },

    async createNotice(input) {
      await wait();
      const data = parse(noticeSchema, input);
      db.notices.unshift({ id: newId("N"), date: today(), ...data });
      return adminSnapshot(db);
    },

    async deleteNotice(noticeId) {
      await wait();
      const before = db.notices.length;
      db.notices = db.notices.filter((n) => n.id !== noticeId);
      if (db.notices.length === before) throw new ApiError("not_found", "That notice was already removed.");
      for (const s of db.students) s.readNotices = s.readNotices.filter((id) => id !== noticeId);
      return adminSnapshot(db);
    },
  };

  /* ---------- Sign-in ---------- */

  const auth: AuthApi = {
    async login(input) {
      await wait();
      if (failedLogins >= MAX_FAILED_LOGINS) {
        throw new ApiError("rate_limited", "Too many attempts. Wait a few minutes, then try again.");
      }
      const data = parse(loginSchema, input);
      if (data.password === MOCK_WRONG_PASSWORD) {
        failedLogins += 1;
        // Same message whether the email or the password is wrong.
        throw new ApiError("unauthorized", "That email and password don't match. Try again.");
      }
      failedLogins = 0;
      return { role: data.identifier.endsWith(MOCK_STAFF_DOMAIN) ? "staff" : "student" };
    },

    async requestPasswordReset(input) {
      await wait();
      parse(forgotPasswordSchema, input);
      // Resolve the same way whether or not the account exists.
    },

    async resetPassword(input) {
      await wait();
      const data = parse(resetPasswordSchema, input);
      if (data.token === MOCK_EXPIRED_RESET_TOKEN) {
        throw new ApiError("conflict", "This reset link has expired. Ask for a new one.");
      }
    },

    async logout() {
      await wait();
    },
  };

  return { student, admin, auth };
}
