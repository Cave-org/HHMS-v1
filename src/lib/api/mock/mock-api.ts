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
import type { Booking, MaintenanceRequest, Payment, Student, VacationStay } from "@/lib/domain/types";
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
  registerSchema,
  reportRequestSchema,
  requestChangesSchema,
  requestUpdateSchema,
  resetPasswordSchema,
  vacationAcceptSchema,
  vacationReasonSchema,
  vacationRequestSchema,
} from "@/lib/validation/schemas";
import { formatDate } from "@/lib/format";
import { isActiveStay, vacationDatesProblem, vacationFee } from "@/lib/vacation";
import { DOCUMENT_UPLOAD, PHOTO_UPLOAD, checkUpload } from "@/lib/validation/upload";
import { ApiError, type AdminApi, type AuthApi, type PublicApi, type Role, type StudentApi } from "../types";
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
  /** Who is signed in when the mock starts. Default: the student, Ama. */
  session?: Role | null;
  /** Told whenever someone signs in or out, so the preview can remember it. */
  onSessionChange?: (session: Role | null) => void;
};

export type MockApis = { public: PublicApi; student: StudentApi; admin: AdminApi; auth: AuthApi };

/** Passwords the mock treats as wrong, so the error states can be tried. */
export const MOCK_WRONG_PASSWORD = "incorrect";
export const MOCK_EXPIRED_RESET_TOKEN = "expired-reset-token-0000";
/** In the mock, anyone signing in with an email at this domain is hall staff. */
export const MOCK_STAFF_DOMAIN = "@harmony.example";
/** A Mobile Money number the mock always declines, to try the failure screen. */
export const MOCK_DECLINED_PHONE = "0249999999";
const MAX_FAILED_LOGINS = 5;
/** Don't nag: one payment reminder per student per day. */
const REMINDER_GAP_MS = 24 * 60 * 60 * 1000;

export function createMockApis(options: MockOptions = {}): MockApis {
  const latencyMs = options.latencyMs ?? 500;
  const now = options.now ?? (() => new Date());
  const db: MockDb = seedDb(options.scenario ?? "resident");
  let failedLogins = 0;
  let counter = 0;
  /** Payments waiting on the "provider": how often they've been checked, and the number charged. */
  const pendingPayments = new Map<string, { checks: number; phone: string | null }>();
  let session: Role | null = options.session === undefined ? "student" : options.session;

  function setSession(next: Role | null) {
    session = next;
    options.onSessionChange?.(next);
  }

  /** Like the real server: no session, no data. */
  function requireSignedIn() {
    if (!session) throw new ApiError("unauthorized", "Your session has ended. Please log in again.");
  }

  function requireStaff() {
    requireSignedIn();
    if (session !== "staff") throw new ApiError("forbidden", "This page is for hall office staff.");
  }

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

  // MOCK ONLY: staff may open the student dashboard (as Ama) to preview it.
  // The real server must refuse student endpoints to staff accounts.
  function me(): DbStudent {
    requireSignedIn();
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

  function stayById(id: string, owner?: DbStudent): { s: DbStudent; stay: VacationStay } {
    for (const s of owner ? [owner] : db.students) {
      const stay = s.vacationStays.find((v) => v.id === id);
      if (stay) return { s, stay };
    }
    throw new ApiError("not_found", "We couldn't find that vacation stay.");
  }

  function addDays(isoDate: string, days: number) {
    const d = new Date(`${isoDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  /* ---------- Public (no sign-in) ---------- */

  const publicApi: PublicApi = {
    async listRooms() {
      await wait();
      return roomListings(db);
    },
  };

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
      requireSignedIn();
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

    async startPayment(input) {
      await wait();
      const s = me();
      requireApproved(s);
      if (!s.booking || !billingFor(db, s)) throw new ApiError("conflict", "Book a room before paying fees.");
      if (s.payments.some((p) => p.status === "Pending")) {
        throw new ApiError("conflict", "You have a payment waiting for approval. Finish or cancel that one first.");
      }
      const balance = balanceOf(db, s);
      if (balance === 0) throw new ApiError("conflict", "You're already fully paid for this semester.");
      const minimum = s.booking.status === "awaiting_payment" ? s.booking.deposit : MIN_PART_PAYMENT;
      const data = parse(paymentSchema({ balance, minimum }), input);

      const payment: Payment = {
        id: newId("PAY"),
        date: today(),
        amount: data.amount,
        method: data.method,
        status: "Pending",
        term: db.period,
      };
      s.payments = [payment, ...s.payments];
      pendingPayments.set(payment.id, { checks: 0, phone: data.phone ?? null });
      return structuredClone(payment);
    },

    async checkPayment(paymentId) {
      await wait();
      const s = me();
      const payment = s.payments.find((p) => p.id === paymentId);
      if (!payment) throw new ApiError("not_found", "We couldn't find that payment.");
      const pending = pendingPayments.get(paymentId);
      if (payment.status === "Pending" && pending) {
        pending.checks += 1;
        // Stand-in for the provider: cards settle at once; Mobile Money on the
        // second check (as if the student took a moment to enter their PIN).
        if (pending.phone === MOCK_DECLINED_PHONE) {
          payment.status = "Failed";
          payment.failureReason = "The payment was declined. Check your balance and PIN, then try again.";
        } else if (payment.method === "Card" || pending.checks >= 2) {
          payment.status = "Successful";
          const paidStay = payment.vacationStayId ? s.vacationStays.find((v) => v.id === payment.vacationStayId) : undefined;
          if (paidStay) {
            paidStay.status = "paid";
            paidStay.updates.push({ at: timestamp(), text: `Paid with ${payment.method}.`, by: "student" });
          } else if (s.booking?.status === "awaiting_payment") {
            s.booking = { ...s.booking, status: "confirmed" };
            s.movedInAt = today();
          }
        }
        if (payment.status !== "Pending") pendingPayments.delete(paymentId);
      }
      return { payment: structuredClone(payment), dashboard: dashboardSnapshot(db, s) };
    },

    async requestVacationStay(input) {
      await wait();
      const s = me();
      if (s.booking?.status !== "confirmed") {
        throw new ApiError("forbidden", "Vacation stays are for students living in the hall this semester.");
      }
      if (!db.vacation) throw new ApiError("conflict", "Vacation stay requests aren't open right now.");
      const data = parse(vacationRequestSchema, input);
      const problem = vacationDatesProblem(data.startDate, data.endDate, db.vacation);
      if (problem) throw new ApiError("validation", problem);
      if (s.vacationStays.some(isActiveStay)) {
        throw new ApiError("conflict", "You already have a vacation stay. Cancel it to ask for different dates.");
      }
      const stay: VacationStay = {
        id: newId("VAC"),
        roomId: s.booking.roomId,
        bedLabel: s.booking.bedLabel,
        startDate: data.startDate,
        endDate: data.endDate,
        reason: data.details ? `${data.reason}: ${data.details}` : data.reason,
        status: "requested",
        requestedAt: timestamp(),
        fee: vacationFee(data.startDate, data.endDate, db.vacation),
        updates: [{ at: timestamp(), text: "Vacation stay requested.", by: "student" }],
      };
      s.vacationStays = [stay, ...s.vacationStays];
      return dashboardSnapshot(db, s);
    },

    async cancelVacationStay(stayId) {
      await wait();
      const s = me();
      const { stay } = stayById(stayId, s);
      if (stay.status !== "requested" && stay.status !== "accepted") {
        throw new ApiError("conflict", "A paid stay can only be cancelled by the hall office.");
      }
      stay.status = "cancelled";
      stay.updates.push({ at: timestamp(), text: "Cancelled by you.", by: "student" });
      return dashboardSnapshot(db, s);
    },

    async startVacationPayment(stayId, input) {
      await wait();
      const s = me();
      const { stay } = stayById(stayId, s);
      if (stay.status !== "accepted") throw new ApiError("conflict", "Only an accepted stay can be paid for.");
      if (s.payments.some((p) => p.status === "Pending")) {
        throw new ApiError("conflict", "You have a payment waiting for approval. Finish or cancel that one first.");
      }
      const data = parse(paymentSchema({ balance: stay.fee.total, minimum: stay.fee.total }), {
        ...input,
        amount: stay.fee.total,
      });
      const payment: Payment = {
        id: newId("PAY"),
        date: today(),
        amount: data.amount,
        method: data.method,
        status: "Pending",
        term: db.vacation?.name ?? "Vacation",
        vacationStayId: stay.id,
      };
      s.payments = [payment, ...s.payments];
      pendingPayments.set(payment.id, { checks: 0, phone: data.phone ?? null });
      return structuredClone(payment);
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
      requireSignedIn();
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
      requireStaff();
      return adminSnapshot(db);
    },

    async approveStudent(studentId) {
      await wait();
      requireStaff();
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
      requireStaff();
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
      requireStaff();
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
      requireStaff();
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
      requireStaff();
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
      requireStaff();
      const { s, booking } = bookingById(bookingId);
      if (booking.status !== "awaiting_payment") {
        throw new ApiError("conflict", "This booking is paid. Moving a resident out isn't supported yet.");
      }
      s.booking = null;
      return adminSnapshot(db);
    },

    async sendPaymentReminder(studentId) {
      await wait();
      requireStaff();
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
      requireStaff();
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
      requireStaff();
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
      requireStaff();
      const data = parse(noticeSchema, input);
      db.notices.unshift({ id: newId("N"), date: today(), ...data });
      return adminSnapshot(db);
    },

    async deleteNotice(noticeId) {
      await wait();
      requireStaff();
      const before = db.notices.length;
      db.notices = db.notices.filter((n) => n.id !== noticeId);
      if (db.notices.length === before) throw new ApiError("not_found", "That notice was already removed.");
      for (const s of db.students) s.readNotices = s.readNotices.filter((id) => id !== noticeId);
      return adminSnapshot(db);
    },

    async acceptVacationStay(input) {
      await wait();
      requireStaff();
      const data = parse(vacationAcceptSchema, input);
      const { stay } = stayById(data.stayId);
      if (stay.status !== "requested") throw new ApiError("conflict", "This request has already been answered.");
      if (data.startDate && data.endDate && (data.startDate !== stay.startDate || data.endDate !== stay.endDate)) {
        if (!db.vacation) throw new ApiError("conflict", "Vacation stays aren't open right now.");
        const problem = vacationDatesProblem(data.startDate, data.endDate, db.vacation);
        if (problem) throw new ApiError("validation", problem);
        stay.requestedDates = { startDate: stay.startDate, endDate: stay.endDate };
        stay.startDate = data.startDate;
        stay.endDate = data.endDate;
        stay.fee = vacationFee(data.startDate, data.endDate, db.vacation);
      }
      stay.status = "accepted";
      if (data.note) stay.officeNote = data.note;
      const changed = stay.requestedDates ? ` New dates: ${formatDate(stay.startDate)} to ${formatDate(stay.endDate)}.` : "";
      stay.updates.push({ at: timestamp(), text: `Accepted by the hall office.${changed} Pay to confirm your stay.`, by: "office" });
      return adminSnapshot(db);
    },

    async declineVacationStay(input) {
      await wait();
      requireStaff();
      const data = parse(vacationReasonSchema, input);
      const { stay } = stayById(data.stayId);
      if (stay.status !== "requested") throw new ApiError("conflict", "This request has already been answered.");
      stay.status = "declined";
      stay.officeNote = data.reason;
      stay.updates.push({ at: timestamp(), text: `Declined: ${data.reason}`, by: "office" });
      return adminSnapshot(db);
    },

    async cancelVacationStay(input) {
      await wait();
      requireStaff();
      const data = parse(vacationReasonSchema, input);
      const { stay } = stayById(data.stayId);
      if (stay.status !== "accepted" && stay.status !== "paid") {
        throw new ApiError("conflict", "Only an accepted or paid stay that hasn't started can be cancelled.");
      }
      const wasPaid = stay.status === "paid";
      stay.status = "cancelled";
      stay.officeNote = data.reason;
      stay.updates.push({
        at: timestamp(),
        text: `Cancelled by the hall office: ${data.reason}${wasPaid ? " The office will arrange your refund." : ""}`,
        by: "office",
      });
      return adminSnapshot(db);
    },

    async checkInVacationStay(stayId) {
      await wait();
      requireStaff();
      const { stay } = stayById(stayId);
      if (stay.status !== "paid") throw new ApiError("conflict", "Only a paid stay can be checked in.");
      stay.status = "checked_in";
      stay.updates.push({ at: timestamp(), text: "Checked in by the hall office.", by: "office" });
      return adminSnapshot(db);
    },

    async checkOutVacationStay(stayId) {
      await wait();
      requireStaff();
      const { stay } = stayById(stayId);
      if (stay.status !== "checked_in") throw new ApiError("conflict", "Only a stay in progress can be checked out.");
      stay.status = "checked_out";
      stay.updates.push({ at: timestamp(), text: "Checked out. Thanks for staying with us.", by: "office" });
      return adminSnapshot(db);
    },
  };

  /* ---------- Sign-in ---------- */

  const auth: AuthApi = {
    async register(input, document) {
      await wait();
      const data = parse(registerSchema, input);
      const problem = checkUpload(document, DOCUMENT_UPLOAD);
      if (problem) throw new ApiError("validation", problem);
      const reference = `HHMS-${String(4000 + ++counter)}`;
      const taken = db.students.some((s) => s.student.email === data.email || s.student.studentId === data.studentId);
      // Same answer either way, so nobody can test which emails have accounts.
      if (taken) return { reference };
      const id = `stu_${String(db.students.length + 1).padStart(2, "0")}_${counter}`;
      db.students.push({
        student: {
          id,
          firstName: data.fullName.split(/\s+/)[0],
          fullName: data.fullName,
          studentId: data.studentId,
          programme: data.programme,
          level: data.level,
          school: data.institution,
          email: data.email,
          phone: data.phone,
          status: "pending_review",
          studentIdDocument: "in_review",
          emergencyContact: null,
          notifications: { email: true, sms: true },
        },
        appliedAt: timestamp(),
        booking: null,
        movedInAt: null,
        payments: [],
        requests: [],
        readNotices: [],
        remindedAt: null,
        vacationStays: [],
      });
      return { reference };
    },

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
      const role: Role = data.identifier.endsWith(MOCK_STAFF_DOMAIN) ? "staff" : "student";
      setSession(role);
      return { role };
    },

    async getSession() {
      await wait();
      if (!session) return null;
      const name = session === "staff" ? db.hall.office.warden : (findStudent(db, db.currentStudentId)?.student.fullName ?? "Student");
      return { role: session, name };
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
      setSession(null);
    },
  };

  return { public: publicApi, student, admin, auth };
}
