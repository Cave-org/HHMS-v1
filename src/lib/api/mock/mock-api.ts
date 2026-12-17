/**
 * In-memory adapter that behaves like the real backend should: it validates
 * every input with the shared schemas, enforces business rules, never hands
 * out references to its own state, and fails with `ApiError`s.
 *
 * Use it to build and test screens before the backend exists. Change the
 * preview scenario from the dev switcher in the dashboard (development only).
 */

import type { z } from "zod";
import type { DashboardSnapshot, MaintenanceRequest, Payment, Student } from "@/lib/domain/types";
import {
  bookingSchema,
  changePasswordSchema,
  contactDetailsSchema,
  emergencyContactSchema,
  forgotPasswordSchema,
  loginSchema,
  notificationPreferencesSchema,
  paymentSchema,
  reportRequestSchema,
  resetPasswordSchema,
} from "@/lib/validation/schemas";
import { DOCUMENT_UPLOAD, PHOTO_UPLOAD, checkUpload } from "@/lib/validation/upload";
import { ApiError, type AuthApi, type StudentApi } from "../types";
import {
  BOOKING_DEPOSIT,
  CURRENT_PERIOD,
  MIN_PART_PAYMENT,
  assignmentFor,
  billingFor,
  seedState,
  type MockState,
  type Scenario,
} from "./seed";

export type MockOptions = {
  scenario?: Scenario;
  /** Simulated network delay in ms. Tests pass 0. */
  latencyMs?: number;
  /** Clock, so tests can pin dates. */
  now?: () => Date;
};

/** Passwords the mock treats as wrong, so the error states can be tried. */
export const MOCK_WRONG_PASSWORD = "incorrect";
export const MOCK_EXPIRED_RESET_TOKEN = "expired-reset-token-0000";
const MAX_FAILED_LOGINS = 5;

export function createMockApis(options: MockOptions = {}): { student: StudentApi; auth: AuthApi } {
  const latencyMs = options.latencyMs ?? 500;
  const now = options.now ?? (() => new Date());
  const state: MockState = seedState(options.scenario ?? "resident");
  let failedLogins = 0;

  const wait = () => (latencyMs > 0 ? new Promise((r) => setTimeout(r, latencyMs)) : Promise.resolve());
  const today = () => now().toISOString().slice(0, 10);
  const timestamp = () => now().toISOString();
  const newId = (prefix: string) => `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

  /** Parse like a server would: invalid input becomes a `validation` error. */
  function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
    const result = schema.safeParse(input);
    if (!result.success) throw new ApiError("validation", result.error.issues[0]?.message ?? "Check your details.");
    return result.data;
  }

  function snapshot(): DashboardSnapshot {
    const { rooms: _rooms, ...rest } = state;
    void _rooms;
    const copy = structuredClone(rest);
    if (copy.billing && copy.booking) {
      copy.billing.minimumPayment =
        copy.booking.status === "awaiting_payment" ? copy.booking.deposit : MIN_PART_PAYMENT;
    }
    return copy;
  }

  function requireApproved() {
    if (state.student.status !== "approved") {
      throw new ApiError("forbidden", "Your account needs to be approved before you can do this.");
    }
  }

  function paidThisTerm(): number {
    return state.payments
      .filter((p) => p.term === CURRENT_PERIOD && p.status === "Successful")
      .reduce((sum, p) => sum + p.amount, 0);
  }

  function findRequest(id: string): MaintenanceRequest {
    const request = state.requests.find((r) => r.id === id);
    if (!request) throw new ApiError("not_found", "We couldn't find that request.");
    return request;
  }

  function updateStudent(patch: Partial<Student>): Student {
    state.student = { ...state.student, ...patch };
    return structuredClone(state.student);
  }

  const student: StudentApi = {
    async getDashboard() {
      await wait();
      return snapshot();
    },

    async listRooms() {
      await wait();
      return structuredClone(state.rooms);
    },

    async createBooking(input) {
      await wait();
      requireApproved();
      const data = parse(bookingSchema, input);
      if (state.booking) throw new ApiError("conflict", "You already have a booking for this semester.");
      const listing = state.rooms.find((r) => r.id === data.roomId);
      const bed = listing?.beds.find((b) => b.id === data.bedId);
      if (!listing || !bed) throw new ApiError("not_found", "That room is no longer listed.");
      if (!bed.available) throw new ApiError("conflict", "Someone has just taken that bed. Please choose another.");

      bed.available = false;
      const hold = new Date(now());
      hold.setUTCDate(hold.getUTCDate() + 3);
      state.booking = {
        id: newId("BKG"),
        roomId: listing.id,
        bedId: bed.id,
        bedLabel: bed.label,
        period: CURRENT_PERIOD,
        status: "awaiting_payment",
        createdAt: timestamp(),
        holdUntil: hold.toISOString().slice(0, 10),
        deposit: BOOKING_DEPOSIT,
      };
      state.billing = billingFor(listing);
      return snapshot();
    },

    async cancelBooking() {
      await wait();
      const booking = state.booking;
      if (!booking) throw new ApiError("not_found", "You don't have a booking to cancel.");
      if (booking.status !== "awaiting_payment") {
        throw new ApiError("conflict", "A paid booking can only be cancelled by the hall office.");
      }
      const bed = state.rooms.find((r) => r.id === booking.roomId)?.beds.find((b) => b.id === booking.bedId);
      if (bed) bed.available = true;
      state.booking = null;
      state.billing = null;
      return snapshot();
    },

    async makePayment(input) {
      await wait();
      requireApproved();
      if (!state.billing || !state.booking) throw new ApiError("conflict", "Book a room before paying fees.");
      const balance = Math.max(0, state.billing.total - paidThisTerm());
      if (balance === 0) throw new ApiError("conflict", "You're already fully paid for this semester.");
      const awaitingDeposit = state.booking.status === "awaiting_payment";
      const minimum = awaitingDeposit ? state.booking.deposit : MIN_PART_PAYMENT;
      const data = parse(paymentSchema({ balance, minimum }), input);

      const payment: Payment = {
        id: newId("PAY"),
        date: today(),
        amount: data.amount,
        method: data.method,
        status: "Successful",
        term: CURRENT_PERIOD,
      };
      state.payments = [payment, ...state.payments];

      if (awaitingDeposit) {
        const listing = state.rooms.find((r) => r.id === state.booking!.roomId)!;
        state.booking = { ...state.booking, status: "confirmed" };
        state.room = assignmentFor(listing, state.booking.bedLabel, today());
      }
      return snapshot();
    },

    async createRequest(input, photo) {
      await wait();
      requireApproved();
      if (!state.room) throw new ApiError("forbidden", "You can report problems once you've moved into a room.");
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
      state.requests = [request, ...state.requests];
      return structuredClone(request);
    },

    async cancelRequest(requestId) {
      await wait();
      const request = findRequest(requestId);
      if (request.status !== "open") {
        throw new ApiError("conflict", "Only requests nobody has started on can be cancelled.");
      }
      request.status = "cancelled";
      request.updates.push({ at: timestamp(), text: "Cancelled by you.", by: "student" });
      return structuredClone(request);
    },

    async confirmRequestFixed(requestId, fixed) {
      await wait();
      const request = findRequest(requestId);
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
      const ids = new Set(noticeIds);
      state.notices = state.notices.map((n) => (ids.has(n.id) ? { ...n, unread: false } : n));
    },

    async updateContactDetails(input) {
      await wait();
      const data = parse(contactDetailsSchema, input);
      return updateStudent(data);
    },

    async updateEmergencyContact(input) {
      await wait();
      const data = parse(emergencyContactSchema, input);
      return updateStudent({ emergencyContact: data });
    },

    async updateNotificationPreferences(input) {
      await wait();
      const data = parse(notificationPreferencesSchema, input);
      return updateStudent({ notifications: data });
    },

    async uploadStudentId(file) {
      await wait();
      const problem = checkUpload(file, DOCUMENT_UPLOAD);
      if (problem) throw new ApiError("validation", problem);
      return updateStudent({
        studentIdDocument: "in_review",
        status: state.student.status === "approved" ? "approved" : "pending_review",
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

  return { student, auth };
}
