/**
 * Types for the hall office (admin) side. Same rules as `types.ts`:
 * money in pesewas, dates as ISO strings, ids opaque.
 */

import type {
  Booking,
  EmergencyContact,
  HallInfo,
  MaintenanceRequest,
  Notice,
  Payment,
  RoomListing,
  Student,
  VacationPeriod,
  VacationStay,
} from "./types";

/** A short reference to a student, for lists. */
export type PersonRef = { id: string; name: string };

export type BedState =
  /** Nobody has it; students can book it. */
  | "free"
  /** Booked, waiting for the deposit. */
  | "held"
  /** Deposit paid; someone lives here. */
  | "occupied"
  /** Taken off the market by the office (broken, being repaired). */
  | "out_of_service";

export type AdminBed = {
  id: string;
  label: string;
  state: BedState;
  occupant?: PersonRef;
};

export type AdminRoom = Omit<RoomListing, "beds"> & { beds: AdminBed[] };

export type AdminStudent = Pick<
  Student,
  | "id"
  | "fullName"
  | "studentId"
  | "programme"
  | "level"
  | "school"
  | "email"
  | "phone"
  | "status"
  | "statusNote"
  | "studentIdDocument"
> & {
  /** ISO timestamp of the sign-up. */
  appliedAt: string;
  emergencyContact: EmergencyContact | null;
  booking: Booking | null;
  /** Fees for this semester, in pesewas. Null when there's no booking. */
  total: number | null;
  paid: number;
  balance: number;
  /** ISO timestamp of the last payment reminder, if any. */
  remindedAt: string | null;
};

export type AdminBooking = Booking & { student: PersonRef };
export type AdminPayment = Payment & { student: PersonRef };
export type AdminRequest = MaintenanceRequest & { student: PersonRef; roomId: string | null };

export type AdminVacationStay = VacationStay & { student: PersonRef };

export type StaffMember = {
  id: string;
  name: string;
  /** What they fix, e.g. "Plumbing". */
  trade: string;
};

export type AdminNotice = Omit<Notice, "unread"> & {
  /** How many students have opened it. */
  readCount: number;
};

/** Everything the hall office screens need, in one load. */
export type AdminSnapshot = {
  period: string;
  dueDate: string;
  students: AdminStudent[];
  rooms: AdminRoom[];
  bookings: AdminBooking[];
  payments: AdminPayment[];
  requests: AdminRequest[];
  notices: AdminNotice[];
  staff: StaffMember[];
  hall: HallInfo;
  vacation: VacationPeriod | null;
  /** Newest request first. */
  vacationStays: AdminVacationStay[];
};
