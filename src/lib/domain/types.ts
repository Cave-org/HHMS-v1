/**
 * Domain types for the student side of HHMS.
 *
 * These describe the data the UI works with, independent of where it comes
 * from (the mock adapter today, the real API later). Rules:
 * - Money is always an integer number of PESEWAS (GH₵ 1 = 100 pesewas).
 *   Never store cedis as floats. Format with `formatCedis()` from `@/lib/format`.
 * - Dates are ISO 8601 strings ("2026-12-16" or a full timestamp).
 *   Format them for display with the helpers in `@/lib/format`.
 * - IDs are opaque strings. Never parse meaning out of them.
 */

/* ---------- Student and account ---------- */

/** Where the student is in the approval process after signing up. */
export type AccountStatus =
  /** Documents submitted, the hall office hasn't checked them yet. */
  | "pending_review"
  /** The office needs something fixed or re-uploaded (see `statusNote`). */
  | "action_required"
  /** Verified student. Can book a room, pay and report problems. */
  | "approved";

export type DocumentStatus = "missing" | "in_review" | "verified" | "rejected";

export type EmergencyContact = {
  name: string;
  relationship: string;
  phone: string;
};

export type NotificationPreferences = {
  email: boolean;
  sms: boolean;
};

export type Student = {
  id: string;
  firstName: string;
  fullName: string;
  studentId: string;
  programme: string;
  level: string;
  school: string;
  email: string;
  phone: string;
  status: AccountStatus;
  /** Message from the office, shown when status is `action_required`. */
  statusNote?: string;
  studentIdDocument: DocumentStatus;
  emergencyContact: EmergencyContact | null;
  notifications: NotificationPreferences;
};

/* ---------- Rooms and booking ---------- */

export type RoomType = "Single" | "2-in-a-room" | "4-in-a-room";
export type Amenity = "Ensuite" | "With balcony" | "Air-conditioned" | "Wi-Fi";

export type Bed = {
  id: string;
  label: string;
  available: boolean;
};

/** A room a student can book. */
export type RoomListing = {
  id: string;
  block: string;
  floor: string;
  type: RoomType;
  amenities: Amenity[];
  /** Price per bed for one semester, in pesewas. */
  pricePerSemester: number;
  photo?: string;
  photoAlt?: string;
  beds: Bed[];
};

export type BookingStatus =
  /** Bed is held; the student must pay the deposit before `holdUntil`. */
  | "awaiting_payment"
  /** Deposit paid. The room is the student's for the semester. */
  | "confirmed";

export type Booking = {
  id: string;
  roomId: string;
  bedId: string;
  bedLabel: string;
  period: string;
  status: BookingStatus;
  createdAt: string;
  /** Last day to pay the deposit before the hold is released. */
  holdUntil: string;
  /** Minimum first payment that confirms the booking, in pesewas. */
  deposit: number;
};

export type Roommate = {
  name: string;
  programme: string;
};

/** The room the student lives in, once a booking is confirmed. */
export type RoomAssignment = {
  roomId: string;
  block: string;
  floor: string;
  type: RoomType;
  amenities: string[];
  photo?: string;
  bedLabel: string;
  keyNumber: string;
  since: string;
  moveOut: string;
  roommates: Roommate[];
};

export type HallOffice = {
  name: string;
  warden: string;
  phone: string;
  email: string;
  hours: string;
};

export type HallInfo = {
  office: HallOffice;
  facilities: string[];
  rules: string[];
};

/* ---------- Money ---------- */

export type PaymentMethod = "MTN MoMo" | "Telecel Cash" | "AT Money" | "Card";
export type PaymentStatus = "Successful" | "Pending" | "Failed";

export type Payment = {
  id: string;
  /** ISO date the payment was made. */
  date: string;
  /** In pesewas. */
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  /** Semester the payment counts towards, e.g. "Second semester 2026/27". */
  term: string;
  /** Why a Failed payment didn't go through, safe to show the student. */
  failureReason?: string;
  /** Set when the payment is for a vacation stay, not semester fees. */
  vacationStayId?: string;
};

export type FeeLine = { label: string; amount: number };

export type Billing = {
  period: string;
  /** In pesewas. */
  total: number;
  /** ISO date. */
  dueDate: string;
  breakdown: FeeLine[];
  /** Smallest payment accepted right now (the deposit while a booking awaits payment), in pesewas. */
  minimumPayment: number;
};

/* ---------- Maintenance ---------- */

export type RequestStatus = "open" | "in_progress" | "resolved" | "cancelled";

export const REQUEST_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Furniture",
  "Cleaning",
  "Internet",
  "Other",
] as const;
export type RequestCategory = (typeof REQUEST_CATEGORIES)[number];

export type RequestUpdate = {
  /** ISO timestamp. */
  at: string;
  text: string;
  by: "student" | "office" | "staff";
};

export type MaintenanceRequest = {
  id: string;
  title: string;
  category: RequestCategory;
  details?: string;
  urgent: boolean;
  status: RequestStatus;
  /** ISO timestamp. */
  createdAt: string;
  assignee?: string;
  hasPhoto: boolean;
  /** True once the student has confirmed a resolved request is really fixed. */
  studentConfirmed: boolean;
  /** Oldest first. */
  updates: RequestUpdate[];
};

/* ---------- Notices ---------- */

export type NoticeTag = "Maintenance" | "Office" | "Community";

export type Notice = {
  id: string;
  title: string;
  body: string;
  /** ISO date it was posted. */
  date: string;
  /** ISO date the thing it's about happens (water off, a drill, a match), if it has one. */
  eventDate?: string;
  tag: NoticeTag;
  unread: boolean;
};

/* ---------- Everything the dashboard needs on first load ---------- */

/* ---------- Vacation stays ---------- */

/**
 * The break when residents may ask to stay on, and what it costs.
 * Rates in pesewas.
 */
export type VacationPeriod = {
  name: string;
  /** First and last nights students can book, as ISO dates. */
  opens: string;
  closes: string;
  dailyRate: number;
  weeklyRate: number;
};

export type VacationStayStatus =
  /** Sent, waiting for the office. */
  | "requested"
  /** The office said yes; the student now pays. */
  | "accepted"
  | "declined"
  /** Paid; the bed is theirs for those dates. */
  | "paid"
  | "checked_in"
  | "checked_out"
  | "cancelled";

/** What a stay costs: whole weeks at the weekly rate, the rest by the day. */
export type VacationFee = {
  nights: number;
  weeks: number;
  days: number;
  /** In pesewas. */
  total: number;
};

export type VacationStay = {
  id: string;
  /** Residents stay in their own bed. */
  roomId: string;
  bedLabel: string;
  /** First night and the morning they leave, as ISO dates. */
  startDate: string;
  endDate: string;
  reason: string;
  status: VacationStayStatus;
  requestedAt: string;
  fee: VacationFee;
  /** Why the office declined, cancelled or changed the dates. */
  officeNote?: string;
  /** The dates the student first asked for, if the office changed them. */
  requestedDates?: { startDate: string; endDate: string };
  updates: RequestUpdate[];
};

export type DashboardSnapshot = {
  student: Student;
  booking: Booking | null;
  room: RoomAssignment | null;
  billing: Billing | null;
  payments: Payment[];
  requests: MaintenanceRequest[];
  notices: Notice[];
  hall: HallInfo;
  /** The coming break, or null when none is open for requests. */
  vacation: VacationPeriod | null;
  /** This student's vacation stays, newest first. */
  vacationStays: VacationStay[];
};
