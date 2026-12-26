/**
 * The mock adapters' in-memory "database", shared by the student, office and
 * auth adapters so a change on one side shows on the other (approve a student
 * in the office, and they can book on their dashboard).
 *
 * MOCK ONLY. Nothing outside `src/lib/api/mock` may import this.
 * The functions below are the "queries": they derive what each side sees, the
 * way a real backend would compute it from its tables.
 */

import type {
  AdminBed,
  AdminRoom,
  AdminSnapshot,
  BedState,
  StaffMember,
} from "@/lib/domain/admin";
import type {
  Billing,
  Booking,
  DashboardSnapshot,
  HallInfo,
  MaintenanceRequest,
  Notice,
  Payment,
  RoomAssignment,
  RoomListing,
  Student,
  VacationPeriod,
  VacationStay,
} from "@/lib/domain/types";

/* ---------- Tables ---------- */

export type DbBed = { id: string; label: string; outOfService: boolean };
export type DbRoom = Omit<RoomListing, "beds"> & { beds: DbBed[] };

export type DbStudent = {
  student: Student;
  appliedAt: string;
  booking: Booking | null;
  /** ISO date the student moved in (booking confirmed). */
  movedInAt: string | null;
  payments: Payment[];
  requests: MaintenanceRequest[];
  /** Notice ids this student has read. */
  readNotices: string[];
  remindedAt: string | null;
  vacationStays: VacationStay[];
};

export type DbNotice = Omit<Notice, "unread">;

export type MockDb = {
  period: string;
  dueDate: string;
  hall: HallInfo;
  staff: StaffMember[];
  rooms: DbRoom[];
  students: DbStudent[];
  notices: DbNotice[];
  /** The student "signed in" on the student side. */
  currentStudentId: string;
  vacation: VacationPeriod | null;
};

/* ---------- Fees ---------- */

export const UTILITIES = 40_000;
export const MAINTENANCE_LEVY = 20_000;
/** Smallest first payment that confirms a booking. */
export const BOOKING_DEPOSIT = 100_000;
/** Smallest part payment once a student has a room. */
export const MIN_PART_PAYMENT = 10_000;
/** Days a bed is held while the student pays the deposit. */
export const HOLD_DAYS = 3;

/* ---------- Lookups ---------- */

export function findStudent(db: MockDb, id: string): DbStudent | undefined {
  return db.students.find((s) => s.student.id === id);
}

export function findRoom(db: MockDb, id: string): DbRoom | undefined {
  return db.rooms.find((r) => r.id === id);
}

/** Who has a booking on this bed, if anyone. */
export function bedHolder(db: MockDb, roomId: string, bedId: string): DbStudent | undefined {
  return db.students.find((s) => s.booking?.roomId === roomId && s.booking.bedId === bedId);
}

export function bedState(db: MockDb, room: DbRoom, bed: DbBed): BedState {
  const holder = bedHolder(db, room.id, bed.id);
  if (holder) return holder.booking!.status === "confirmed" ? "occupied" : "held";
  return bed.outOfService ? "out_of_service" : "free";
}

/* ---------- Money ---------- */

export function billingFor(db: MockDb, s: DbStudent): Billing | null {
  if (!s.booking) return null;
  const room = findRoom(db, s.booking.roomId);
  if (!room) return null;
  return {
    period: db.period,
    total: room.pricePerSemester + UTILITIES + MAINTENANCE_LEVY,
    dueDate: db.dueDate,
    breakdown: [
      { label: "Accommodation", amount: room.pricePerSemester },
      { label: "Utilities (water and power)", amount: UTILITIES },
      { label: "Maintenance levy", amount: MAINTENANCE_LEVY },
    ],
    minimumPayment: s.booking.status === "awaiting_payment" ? s.booking.deposit : MIN_PART_PAYMENT,
  };
}

export function paidThisTerm(db: MockDb, s: DbStudent): number {
  return s.payments
    .filter((p) => p.term === db.period && p.status === "Successful")
    .reduce((sum, p) => sum + p.amount, 0);
}

export function balanceOf(db: MockDb, s: DbStudent): number {
  const billing = billingFor(db, s);
  return billing ? Math.max(0, billing.total - paidThisTerm(db, s)) : 0;
}

/* ---------- Student-side views ---------- */

export function assignmentFor(db: MockDb, s: DbStudent): RoomAssignment | null {
  const booking = s.booking;
  if (!booking || booking.status !== "confirmed") return null;
  const room = findRoom(db, booking.roomId);
  if (!room) return null;
  const roommates = db.students
    .filter((o) => o !== s && o.booking?.roomId === room.id && o.booking.status === "confirmed")
    .map((o) => ({ name: o.student.fullName, programme: `${o.student.programme}, ${o.student.level}` }));
  return {
    roomId: room.id,
    block: room.block,
    floor: room.floor,
    type: room.type,
    amenities: [...room.amenities],
    photo: room.photo,
    bedLabel: booking.bedLabel,
    keyNumber: `${room.id}-${booking.bedLabel.replace(/\D/g, "") || "1"}`,
    since: s.movedInAt ?? booking.createdAt.slice(0, 10),
    moveOut: "2027-05-31",
    roommates,
  };
}

/** Rooms as students see them: a bed is available only if it's free. */
export function roomListings(db: MockDb): RoomListing[] {
  return db.rooms.map(({ beds, ...room }) => ({
    ...room,
    amenities: [...room.amenities],
    beds: beds.map((bed) => ({
      id: bed.id,
      label: bed.label,
      available: bedState(db, { ...room, beds }, bed) === "free",
    })),
  }));
}

export function dashboardSnapshot(db: MockDb, s: DbStudent): DashboardSnapshot {
  const read = new Set(s.readNotices);
  return structuredClone({
    student: s.student,
    booking: s.booking,
    room: assignmentFor(db, s),
    billing: billingFor(db, s),
    payments: s.payments,
    requests: s.requests,
    notices: db.notices.map((n) => ({ ...n, unread: !read.has(n.id) })),
    hall: db.hall,
    vacation: db.vacation,
    vacationStays: s.vacationStays,
  });
}

/* ---------- Office-side view ---------- */

const ref = (s: DbStudent) => ({ id: s.student.id, name: s.student.fullName });

export function adminRooms(db: MockDb): AdminRoom[] {
  return db.rooms.map((room) => {
    const { beds, ...rest } = room;
    return {
      ...rest,
      amenities: [...rest.amenities],
      beds: beds.map((bed): AdminBed => {
        const holder = bedHolder(db, room.id, bed.id);
        return { id: bed.id, label: bed.label, state: bedState(db, room, bed), ...(holder ? { occupant: ref(holder) } : {}) };
      }),
    };
  });
}

export function adminSnapshot(db: MockDb): AdminSnapshot {
  const newestFirst = <T>(items: T[], key: (t: T) => string) =>
    [...items].sort((a, b) => key(b).localeCompare(key(a)));

  return structuredClone({
    period: db.period,
    dueDate: db.dueDate,
    students: newestFirst(db.students, (s) => s.appliedAt).map((s) => ({
      id: s.student.id,
      fullName: s.student.fullName,
      studentId: s.student.studentId,
      programme: s.student.programme,
      level: s.student.level,
      school: s.student.school,
      email: s.student.email,
      phone: s.student.phone,
      status: s.student.status,
      statusNote: s.student.statusNote,
      studentIdDocument: s.student.studentIdDocument,
      appliedAt: s.appliedAt,
      emergencyContact: s.student.emergencyContact,
      booking: s.booking,
      total: billingFor(db, s)?.total ?? null,
      paid: paidThisTerm(db, s),
      balance: balanceOf(db, s),
      remindedAt: s.remindedAt,
    })),
    rooms: adminRooms(db),
    bookings: newestFirst(
      db.students.filter((s) => s.booking).map((s) => ({ ...s.booking!, student: ref(s) })),
      (b) => b.createdAt,
    ),
    payments: newestFirst(
      db.students.flatMap((s) => s.payments.map((p) => ({ ...p, student: ref(s) }))),
      (p) => p.date,
    ),
    requests: newestFirst(
      db.students.flatMap((s) =>
        s.requests.map((r) => ({ ...r, student: ref(s), roomId: s.booking?.roomId ?? null })),
      ),
      (r) => r.createdAt,
    ),
    notices: db.notices.map((n) => ({
      ...n,
      readCount: db.students.filter((s) => s.readNotices.includes(n.id)).length,
    })),
    staff: db.staff,
    hall: db.hall,
    vacation: db.vacation,
    vacationStays: newestFirst(
      db.students.flatMap((s) => s.vacationStays.map((v) => ({ ...v, student: ref(s) }))),
      (v) => v.requestedAt,
    ),
  });
}
