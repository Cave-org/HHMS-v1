import type {
  DashboardSnapshot,
  MaintenanceRequest,
  Payment,
  RoomListing,
  Student,
} from "@/lib/domain/types";
import type { AdminSnapshot } from "@/lib/domain/admin";
import type {
  AssignRequestInput,
  BedServiceInput,
  BookingInput,
  CreateRoomInput,
  ExtendHoldInput,
  NoticeInput,
  RequestChangesInput,
  RequestUpdateInput,
  VacationAcceptInput,
  VacationReasonInput,
  VacationRequestInput,
  ChangePasswordInput,
  ContactDetailsInput,
  EmergencyContactInput,
  ForgotPasswordInput,
  RegisterInput,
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

/** Things anyone can see without signing in (the landing page). */
export interface PublicApi {
  /** Rooms open for booking, with which beds are free. No names or bookings. */
  listRooms(): Promise<RoomListing[]>;
}

export interface StudentApi {
  /** Everything the dashboard needs, in one call. */
  getDashboard(): Promise<DashboardSnapshot>;

  /* Booking */
  listRooms(): Promise<RoomListing[]>;
  createBooking(input: BookingInput): Promise<DashboardSnapshot>;
  cancelBooking(): Promise<DashboardSnapshot>;

  /* Payments: amounts in pesewas */
  /**
   * Asks the provider to charge the student (Mobile Money prompt or card page).
   * Resolves with the payment as "Pending". Nothing counts as paid until
   * `checkPayment` says "Successful", which the server only does once the
   * provider has confirmed it (webhook), never because the browser said so.
   * Rejects with `conflict` while another payment is still pending.
   */
  startPayment(input: PaymentInput): Promise<Payment>;
  /** The payment's latest status, with the dashboard as it now stands. */
  checkPayment(paymentId: string): Promise<{ payment: Payment; dashboard: DashboardSnapshot }>;

  /* Vacation stays: residents only, in their own bed */
  /** Asks to stay over the break. One active stay at a time; dates inside the vacation period. */
  requestVacationStay(input: VacationRequestInput): Promise<DashboardSnapshot>;
  /** Withdraws a stay the student hasn't paid for yet. */
  cancelVacationStay(stayId: string): Promise<DashboardSnapshot>;
  /**
   * Pays for an accepted stay, in full. Like `startPayment`: resolves "Pending",
   * and `checkPayment` marks the stay paid once the provider confirms it.
   */
  startVacationPayment(stayId: string, input: { method: PaymentInput["method"]; phone?: string }): Promise<Payment>;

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

/**
 * The hall office side. Every change returns a fresh snapshot so all office
 * screens stay in step. The backend MUST check the caller is staff on every
 * call: hiding these screens from students is not security.
 */
export interface AdminApi {
  getSnapshot(): Promise<AdminSnapshot>;

  /* Applications */
  approveStudent(studentId: string): Promise<AdminSnapshot>;
  /** Sends the student back a note explaining what to fix. */
  requestStudentChanges(input: RequestChangesInput): Promise<AdminSnapshot>;

  /* Rooms and beds */
  createRoom(input: CreateRoomInput): Promise<AdminSnapshot>;
  /** Take a free bed off the market (broken, being repaired) or put it back. */
  setBedService(input: BedServiceInput): Promise<AdminSnapshot>;

  /* Bookings */
  extendHold(input: ExtendHoldInput): Promise<AdminSnapshot>;
  /** Cancel an unpaid booking and free its bed. */
  releaseBooking(bookingId: string): Promise<AdminSnapshot>;

  /* Payments */
  sendPaymentReminder(studentId: string): Promise<AdminSnapshot>;

  /* Maintenance */
  assignRequest(input: AssignRequestInput): Promise<AdminSnapshot>;
  updateRequest(input: RequestUpdateInput): Promise<AdminSnapshot>;

  /* Notices */
  createNotice(input: NoticeInput): Promise<AdminSnapshot>;
  deleteNotice(noticeId: string): Promise<AdminSnapshot>;

  /* Vacation stays */
  /** Says yes, optionally with different dates (the fee is worked out again). */
  acceptVacationStay(input: VacationAcceptInput): Promise<AdminSnapshot>;
  declineVacationStay(input: VacationReasonInput): Promise<AdminSnapshot>;
  /** Cancels an accepted or paid stay before check-in. A paid one needs a refund from the office. */
  cancelVacationStay(input: VacationReasonInput): Promise<AdminSnapshot>;
  checkInVacationStay(stayId: string): Promise<AdminSnapshot>;
  checkOutVacationStay(stayId: string): Promise<AdminSnapshot>;
}

/** Who signed in. Decides where they land; the server enforces access. */
export type Role = "student" | "staff";

/** The signed-in person, as the server sees them. */
export type Session = { role: Role; name: string };

export interface AuthApi {
  /**
   * Sends a new student's application for the hall office to review.
   * Resolves with a reference to show the student. Resolves the same way even
   * if the email is already registered (no account enumeration): the server
   * should email that person instead.
   */
  register(input: RegisterInput, document: File): Promise<{ reference: string }>;

  /** Rejects with `unauthorized` for a wrong email OR password (never say which). */
  login(input: LoginInput): Promise<{ role: Role }>;
  /** Who is signed in right now, or null if nobody is (or the session expired). */
  getSession(): Promise<Session | null>;
  /** Always resolves, whether or not the email has an account (no account enumeration). */
  requestPasswordReset(input: ForgotPasswordInput): Promise<void>;
  resetPassword(input: ResetPasswordInput): Promise<void>;
  logout(): Promise<void>;
}
