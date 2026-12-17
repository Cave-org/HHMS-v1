import type {
  DashboardSnapshot,
  MaintenanceRequest,
  RoomListing,
  Student,
} from "@/lib/domain/types";
import type {
  BookingInput,
  ChangePasswordInput,
  ContactDetailsInput,
  EmergencyContactInput,
  ForgotPasswordInput,
  LoginInput,
  PaymentInput,
  ReportRequestInput,
  ResetPasswordInput,
} from "@/lib/validation/schemas";

/**
 * The contract between the UI and wherever the data lives.
 *
 * Screens only ever talk to these interfaces (through `@/lib/api`), never to
 * fetch() or sample data directly. To connect the real backend, write a new
 * adapter that implements them and switch to it in `src/lib/api/index.ts`.
 * No screen should need to change.
 *
 * Every method either resolves with fresh data or rejects with an `ApiError`.
 */

export type ApiErrorCode =
  /** Couldn't reach the server (offline, timeout). Safe to retry. */
  | "network"
  /** Not signed in, or the session expired. Send the user to /login. */
  | "unauthorized"
  /** Signed in but not allowed (e.g. account not approved yet). */
  | "forbidden"
  | "not_found"
  /** The input failed validation. `message` is safe to show. */
  | "validation"
  /** The action clashes with current state (e.g. bed already taken). */
  | "conflict"
  /** Too many attempts; ask the user to wait. */
  | "rate_limited"
  | "server";

export class ApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

/** A message that is safe to show to the user for any thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "network") return "We couldn't reach the server. Check your connection and try again.";
    if (error.code === "server") return "Something went wrong on our side. Please try again.";
    return error.message;
  }
  // Never show raw messages from unknown errors: they can leak internals.
  return "Something went wrong. Please try again.";
}

export interface StudentApi {
  /** Everything the dashboard needs, in one call. */
  getDashboard(): Promise<DashboardSnapshot>;

  /* Booking */
  listRooms(): Promise<RoomListing[]>;
  createBooking(input: BookingInput): Promise<DashboardSnapshot>;
  cancelBooking(): Promise<DashboardSnapshot>;

  /* Payments: amounts in pesewas */
  makePayment(input: PaymentInput): Promise<DashboardSnapshot>;

  /* Maintenance */
  createRequest(input: ReportRequestInput, photo: File | null): Promise<MaintenanceRequest>;
  cancelRequest(requestId: string): Promise<MaintenanceRequest>;
  /** After the office marks a request fixed, the student confirms or reopens it. */
  confirmRequestFixed(requestId: string, fixed: boolean): Promise<MaintenanceRequest>;

  /* Notices */
  markNoticesRead(noticeIds: string[]): Promise<void>;

  /* Profile and settings */
  updateContactDetails(input: ContactDetailsInput): Promise<Student>;
  updateEmergencyContact(input: EmergencyContactInput): Promise<Student>;
  updateNotificationPreferences(input: Student["notifications"]): Promise<Student>;
  uploadStudentId(file: File): Promise<Student>;
  changePassword(input: ChangePasswordInput): Promise<void>;
}

export interface AuthApi {
  /** Rejects with `unauthorized` for a wrong email OR password (never say which). */
  login(input: LoginInput): Promise<void>;
  /** Always resolves, whether or not the email has an account (no account enumeration). */
  requestPasswordReset(input: ForgotPasswordInput): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<void>;
  logout(): Promise<void>;
}
