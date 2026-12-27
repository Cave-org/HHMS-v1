/**
 * SAMPLE DATA for the mock adapters only. Nothing outside `src/lib/api/mock`
 * may import this file: screens get data through `@/lib/api`.
 *
 * One hall, ten students, five rooms. "Ama" is the student you see on the
 * student dashboard; her situation changes with the preview scenario. The
 * other students fill the hall office screens.
 *
 * Money is in pesewas (GH₵ 1 = 100).
 */

import type { StaffMember } from "@/lib/domain/admin";
import type {
  Booking,
  HallInfo,
  MaintenanceRequest,
  Payment,
  Student,
  VacationPeriod,
  VacationStay,
} from "@/lib/domain/types";
import { vacationFee } from "@/lib/vacation";
import { BOOKING_DEPOSIT, type DbNotice, type DbRoom, type DbStudent, type MockDb } from "./db";

export const CURRENT_PERIOD = "Second semester 2026/27";
const LAST_PERIOD = "First semester 2026/27";
const FEES_DUE = "2027-01-15";

/**
 * The coming break residents can stay over. PLACEHOLDER rates (GH₵ 60 a night,
 * GH₵ 350 a week): the hall sets the real ones.
 */
export const vacation: VacationPeriod = {
  name: "Long vacation 2027",
  opens: "2027-05-29",
  closes: "2027-08-21",
  dailyRate: 6_000,
  weeklyRate: 35_000,
};

/** The student signed in on the student dashboard. */
export const AMA_ID = "stu_01";

export const hall: HallInfo = {
  office: {
    name: "Hall office, Block A",
    warden: "Mr. Kwame Asante",
    phone: "+233 00 000 0000",
    email: "office@harmony.example",
    hours: "Mon to Sat, 8am to 6pm",
  },
  facilities: [
    "Shared kitchen on each floor",
    "Laundry room, ground floor",
    "Quiet study room, Block A",
    "24-hour security at the gate",
  ],
  rules: [
    "Visitors sign in at the office and leave by 10pm.",
    "Quiet hours run from 10pm to 6am.",
    "No cooking appliances in rooms. Use the floor kitchen.",
    "Report damage within 24 hours so it isn't charged to you.",
  ],
};

export const staff: StaffMember[] = [
  { id: "stf_yaw", name: "Yaw", trade: "Plumbing" },
  { id: "stf_kojo", name: "Kojo", trade: "Electrical" },
  { id: "stf_mensah", name: "Mensah", trade: "Carpentry" },
  { id: "stf_akosua", name: "Akosua", trade: "Cleaning" },
  { id: "stf_selasi", name: "Selasi", trade: "Internet" },
];

function beds(roomId: string, count: number): DbRoom["beds"] {
  const labels = count === 1 ? ["The bed"] : Array.from({ length: count }, (_, i) => `Bed ${i + 1}`);
  return labels.map((label, i) => ({ id: `${roomId}-b${i + 1}`, label, outOfService: false }));
}

export function seedRooms(): DbRoom[] {
  return [
    { id: "A-204", block: "A", floor: "Second floor", type: "2-in-a-room", amenities: ["Ensuite"], pricePerSemester: 360_000, photo: "photo-1648668425549-84b695d2ec2a", photoAlt: "Bright bedroom with a cosy bed, lamp and soft pillows", beds: beds("A-204", 2) },
    { id: "A-210", block: "A", floor: "Second floor", type: "2-in-a-room", amenities: ["Ensuite", "Wi-Fi"], pricePerSemester: 380_000, photo: "photo-1648668425549-84b695d2ec2a", photoAlt: "Bright two-bed room with a desk", beds: beds("A-210", 2) },
    { id: "B-112", block: "B", floor: "First floor", type: "Single", amenities: ["With balcony"], pricePerSemester: 680_000, photo: "photo-1629140727571-9b5c6f6267b4", photoAlt: "Calm single room with a low bed and long curtains", beds: beds("B-112", 1) },
    { id: "C-305", block: "C", floor: "Third floor", type: "4-in-a-room", amenities: ["Wi-Fi"], pricePerSemester: 290_000, photo: "photo-1600054648630-e10e710825f6", photoAlt: "Warm room with a terracotta wall and framed art", beds: beds("C-305", 4) },
    { id: "D-118", block: "D", floor: "First floor", type: "Single", amenities: ["Air-conditioned", "Ensuite"], pricePerSemester: 750_000, photo: "photo-1588046130717-0eb0c9a3ba15", photoAlt: "Airy white bedroom with crisp linen and side lamps", beds: beds("D-118", 1) },
    { id: "A-110", block: "A", floor: "First floor", type: "Single", amenities: ["Ensuite", "Air-conditioned"], pricePerSemester: 740_000, photo: "photo-1646161249396-941393453032", photoAlt: "Bedroom corner with a padded headboard and wooden nightstand", beds: beds("A-110", 1) },
    { id: "B-207", block: "B", floor: "Second floor", type: "4-in-a-room", amenities: ["With balcony", "Wi-Fi"], pricePerSemester: 310_000, photo: "photo-1710224002849-a76ea1068b0d", photoAlt: "Spacious room with a large window and striped rug", beds: beds("B-207", 4) },
    { id: "C-121", block: "C", floor: "First floor", type: "2-in-a-room", amenities: ["With balcony"], pricePerSemester: 460_000, photo: "photo-1600494448655-ae58f58bb945", photoAlt: "Soft pastel bedroom with a round mirror and shelves", beds: beds("C-121", 2) },
    { id: "D-302", block: "D", floor: "Third floor", type: "Single", amenities: ["Ensuite", "With balcony"], pricePerSemester: 710_000, photo: "photo-1613252067198-cc29a8368d09", photoAlt: "Light room with pink bedding and a rattan pendant", beds: beds("D-302", 1) },
  ];
}

export function seedStudent(overrides: Partial<Student> = {}): Student {
  return {
    id: AMA_ID,
    firstName: "Ama",
    fullName: "Ama Serwaa Boateng",
    studentId: "10987654",
    programme: "BSc Information Technology",
    level: "Level 300",
    school: "University of Ghana",
    email: "ama@example.com",
    phone: "0240000000",
    status: "approved",
    studentIdDocument: "verified",
    emergencyContact: { name: "Kofi Boateng", relationship: "Father", phone: "0200000000" },
    notifications: { email: true, sms: true },
    ...overrides,
  };
}

/* ---------- Building blocks ---------- */

const received = (at: string) => ({ at, text: "Request received by the hall office.", by: "office" as const });

function booking(id: string, roomId: string, bed: number, status: Booking["status"], createdAt: string, holdUntil: string): Booking {
  return {
    id,
    roomId,
    bedId: `${roomId}-b${bed}`,
    bedLabel: roomId === "B-112" || roomId === "D-118" ? "The bed" : `Bed ${bed}`,
    period: CURRENT_PERIOD,
    status,
    createdAt,
    holdUntil,
    deposit: BOOKING_DEPOSIT,
  };
}

function pay(id: string, date: string, amount: number, method: Payment["method"], term = CURRENT_PERIOD): Payment {
  return { id, date, amount, method, status: "Successful", term };
}

type Person = Partial<DbStudent> & { student: Student };

function person(p: Person): DbStudent {
  return {
    appliedAt: "2026-07-20T09:00:00Z",
    booking: null,
    movedInAt: null,
    payments: [],
    requests: [],
    readNotices: [],
    remindedAt: null,
    vacationStays: [],
    ...p,
  };
}

function stay(
  id: string,
  roomId: string,
  bedLabel: string,
  startDate: string,
  endDate: string,
  reason: string,
  status: VacationStay["status"],
  requestedAt: string,
  updates: VacationStay["updates"] = [],
): VacationStay {
  return {
    id,
    roomId,
    bedLabel,
    startDate,
    endDate,
    reason,
    status,
    requestedAt,
    fee: vacationFee(startDate, endDate, vacation),
    updates: [{ at: requestedAt, text: "Vacation stay requested.", by: "student" }, ...updates],
  };
}

function other(
  id: string,
  fullName: string,
  studentId: string,
  programme: string,
  level: string,
  extra: Partial<Student> = {},
): Student {
  const firstName = fullName.split(" ")[0];
  return seedStudent({
    id,
    firstName,
    fullName,
    studentId,
    programme,
    level,
    email: `${firstName.toLowerCase()}@example.com`,
    phone: `024${studentId.slice(-7)}`,
    emergencyContact: null,
    ...extra,
  });
}

/* ---------- Ama: the student on the student dashboard ---------- */

const amaRequests: MaintenanceRequest[] = [
  {
    id: "REQ-110",
    title: "Wardrobe door hinge is loose",
    category: "Furniture",
    details: "The left door of the wardrobe drops when opened.",
    urgent: false,
    status: "open",
    createdAt: "2026-12-14T09:12:00Z",
    hasPhoto: false,
    studentConfirmed: false,
    updates: [received("2026-12-14T09:12:00Z")],
  },
  {
    id: "REQ-104",
    title: "Leaking tap in the washroom",
    category: "Plumbing",
    details: "The cold tap drips all night, even when closed tight.",
    urgent: false,
    status: "in_progress",
    createdAt: "2026-12-10T18:40:00Z",
    assignee: "Yaw",
    hasPhoto: true,
    studentConfirmed: false,
    updates: [
      received("2026-12-10T18:40:00Z"),
      { at: "2026-12-11T10:05:00Z", text: "Assigned to Yaw (Plumbing).", by: "office" },
      { at: "2026-12-12T14:30:00Z", text: "Waiting on a new washer, due 18 Dec.", by: "staff" },
    ],
  },
  {
    id: "REQ-097",
    title: "Ceiling fan not working",
    category: "Electrical",
    details: "Fan stopped turning on after the power cut.",
    urgent: true,
    status: "resolved",
    createdAt: "2026-12-02T07:55:00Z",
    assignee: "Kojo",
    hasPhoto: false,
    studentConfirmed: false,
    updates: [
      received("2026-12-02T07:55:00Z"),
      { at: "2026-12-02T09:00:00Z", text: "Assigned to Kojo (Electrical).", by: "office" },
      { at: "2026-12-04T15:20:00Z", text: "Fixed. Fan regulator replaced.", by: "staff" },
    ],
  },
];

function ama(scenario: Scenario): DbStudent {
  switch (scenario) {
    case "resident":
      return person({
        student: seedStudent(),
        appliedAt: "2026-07-28T08:30:00Z",
        booking: booking("BKG-2201", "A-204", 2, "confirmed", "2026-08-02T10:00:00Z", "2026-08-05"),
        movedInAt: "2026-08-15",
        payments: [
          pay("PAY-8821", "2026-12-12", 120_000, "MTN MoMo"),
          pay("PAY-8607", "2026-11-28", 120_000, "Card"),
          pay("PAY-8115", "2026-08-20", 220_000, "MTN MoMo", LAST_PERIOD),
          pay("PAY-7980", "2026-08-04", 200_000, "Telecel Cash", LAST_PERIOD),
        ],
        requests: structuredClone(amaRequests),
        readNotices: ["N-33", "N-28", "N-24", "N-21"],
      });
    case "awaiting_payment":
      return person({
        student: seedStudent(),
        appliedAt: "2026-12-12T08:30:00Z",
        booking: booking("BKG-2290", "A-210", 2, "awaiting_payment", "2026-12-16T10:00:00Z", "2026-12-19"),
      });
    case "approved_no_room":
      return person({ student: seedStudent(), appliedAt: "2026-12-12T08:30:00Z" });
    case "pending_review":
      return person({
        student: seedStudent({ status: "pending_review", studentIdDocument: "in_review" }),
        appliedAt: "2026-12-17T08:30:00Z",
      });
    case "action_required":
      return person({
        student: seedStudent({
          status: "action_required",
          studentIdDocument: "rejected",
          statusNote: "Your student ID photo is too blurry to read. Please upload a clearer photo of the front of the card.",
        }),
        appliedAt: "2026-12-15T08:30:00Z",
      });
  }
}

/* ---------- Everyone else in the hall ---------- */

function others(): DbStudent[] {
  return [
    person({
      student: other("stu_02", "Efua Mensah", "10911223", "BA Economics", "Level 300"),
      booking: booking("BKG-2188", "A-204", 1, "confirmed", "2026-07-30T11:00:00Z", "2026-08-02"),
      movedInAt: "2026-08-14",
      payments: [pay("PAY-8790", "2026-12-08", 300_000, "Telecel Cash")],
      requests: [
        {
          id: "REQ-112",
          title: "Window latch is broken",
          category: "Furniture",
          details: "The window won't close at night and rain comes in.",
          urgent: true,
          status: "open",
          createdAt: "2026-12-16T21:05:00Z",
          hasPhoto: true,
          studentConfirmed: false,
          updates: [received("2026-12-16T21:05:00Z")],
        },
      ],
      readNotices: ["N-31", "N-30", "N-28"],
      vacationStays: [
        stay("VAC-118", "A-204", "Bed 1", "2027-06-01", "2027-07-27", "Internship or work: summer internship at a bank in Accra.", "requested", "2026-12-20T14:10:00Z"),
      ],
    }),
    person({
      student: other("stu_03", "Kwesi Appiah", "10876543", "BSc Computer Science", "Level 400"),
      booking: booking("BKG-2150", "D-118", 1, "confirmed", "2026-07-25T09:00:00Z", "2026-07-28"),
      movedInAt: "2026-08-12",
      payments: [pay("PAY-8650", "2026-11-30", 810_000, "Card")],
      requests: [
        {
          id: "REQ-108",
          title: "Wi-Fi keeps dropping",
          category: "Internet",
          details: "Drops every few minutes in the evening.",
          urgent: false,
          status: "in_progress",
          createdAt: "2026-12-12T19:30:00Z",
          assignee: "Selasi",
          hasPhoto: false,
          studentConfirmed: false,
          updates: [
            received("2026-12-12T19:30:00Z"),
            { at: "2026-12-13T09:15:00Z", text: "Assigned to Selasi (Internet).", by: "office" },
          ],
        },
      ],
      readNotices: ["N-31", "N-30", "N-28", "N-24", "N-21"],
      vacationStays: [
        stay("VAC-112", "D-118", "The bed", "2027-06-14", "2027-06-25", "Resits or classes", "accepted", "2026-12-16T09:30:00Z", [
          { at: "2026-12-17T11:00:00Z", text: "Accepted by the hall office. Pay to confirm your stay.", by: "office" },
        ]),
      ],
    }),
    person({
      student: other("stu_04", "Abena Owusu", "10933418", "BSc Nursing", "Level 200"),
      booking: booking("BKG-2210", "A-210", 1, "confirmed", "2026-08-03T10:00:00Z", "2026-08-06"),
      movedInAt: "2026-08-16",
      payments: [pay("PAY-8120", "2026-08-21", 440_000, "MTN MoMo", LAST_PERIOD)],
      readNotices: ["N-24"],
    }),
    person({
      student: other("stu_05", "Kwabena Darko", "10945870", "BA History", "Level 100"),
      booking: booking("BKG-2236", "C-305", 1, "confirmed", "2026-08-08T10:00:00Z", "2026-08-11"),
      movedInAt: "2026-08-18",
      payments: [
        { ...pay("PAY-8840", "2026-12-15", 53_000, "MTN MoMo", vacation.name), vacationStayId: "VAC-109" },
        pay("PAY-8702", "2026-12-02", 150_000, "AT Money"),
      ],
      readNotices: ["N-30"],
      vacationStays: [
        stay("VAC-109", "C-305", "Bed 1", "2027-05-31", "2027-06-10", "Travel home is difficult", "paid", "2026-12-12T16:45:00Z", [
          { at: "2026-12-13T10:20:00Z", text: "Accepted by the hall office. Pay to confirm your stay.", by: "office" },
          { at: "2026-12-15T08:05:00Z", text: "Paid GH₵ 530 with MTN MoMo.", by: "student" },
        ]),
      ],
    }),
    person({
      student: other("stu_06", "Nana Adjei", "10950112", "BSc Agriculture", "Level 100"),
      appliedAt: "2026-12-14T15:00:00Z",
      booking: booking("BKG-2295", "C-305", 3, "awaiting_payment", "2026-12-17T13:00:00Z", "2026-12-20"),
    }),
    person({
      student: other("stu_07", "Kojo Mensah", "10962001", "BSc Physics", "Level 200", {
        status: "pending_review",
        studentIdDocument: "in_review",
      }),
      appliedAt: "2026-12-18T10:20:00Z",
    }),
    person({
      student: other("stu_08", "Esi Quansah", "10963355", "BA French", "Level 100", {
        status: "pending_review",
        studentIdDocument: "in_review",
        emergencyContact: { name: "Grace Quansah", relationship: "Mother", phone: "0201112222" },
      }),
      appliedAt: "2026-12-19T08:05:00Z",
    }),
    person({
      student: other("stu_09", "Fiifi Arthur", "10958742", "BSc Geography", "Level 300", {
        status: "action_required",
        studentIdDocument: "rejected",
        statusNote: "The student ID you uploaded has expired. Please upload your current card.",
      }),
      appliedAt: "2026-12-11T12:40:00Z",
    }),
    person({
      student: other("stu_10", "Adwoa Sarpong", "10940036", "BSc Business Administration", "Level 200"),
      appliedAt: "2026-12-09T16:10:00Z",
    }),
  ];
}

const notices: DbNotice[] = [
  { id: "N-33", title: "Pest control in all rooms", body: "All rooms will be sprayed from 9am on 9 January. Please keep food sealed and leave your windows open when you go out.", date: "2026-12-22", eventDate: "2027-01-09", tag: "Maintenance" },
  { id: "N-31", title: "Water off in Block A on Friday", body: "Water will be off from 9am to 1pm while the tanks are cleaned. Please store some water the night before.", date: "2026-12-14", eventDate: "2026-12-18", tag: "Maintenance" },
  { id: "N-30", title: "Second semester fees", body: "Fees for the second semester are due by 15 January. You can pay in parts from your dashboard.", date: "2026-12-11", tag: "Office" },
  { id: "N-28", title: "Quiet hours during exams", body: "Quiet hours run from 8pm to 7am until exams end. Thank you for keeping the floors calm.", date: "2026-12-05", tag: "Community" },
  { id: "N-24", title: "Fire drill on Wednesday", body: "There will be a short fire drill at 4pm. Please leave by the nearest stairs and gather at the front car park.", date: "2026-11-27", eventDate: "2026-12-02", tag: "Office" },
  { id: "N-21", title: "Block A football match", body: "Block A plays Block C on Saturday at 5pm on the main pitch. Come and support.", date: "2026-11-20", eventDate: "2026-11-28", tag: "Community" },
];

/* ---------- Scenarios: preview every state of the student dashboard ---------- */

export const SCENARIOS = {
  resident: "Resident (has a room)",
  awaiting_payment: "Booked, deposit not paid",
  approved_no_room: "Approved, no room yet",
  pending_review: "Waiting for approval",
  action_required: "Needs a new document",
} as const;
export type Scenario = keyof typeof SCENARIOS;

export function seedDb(scenario: Scenario): MockDb {
  return {
    period: CURRENT_PERIOD,
    dueDate: FEES_DUE,
    hall: structuredClone(hall),
    staff: structuredClone(staff),
    rooms: seedRooms(),
    students: [ama(scenario), ...others()],
    notices: structuredClone(notices),
    currentStudentId: AMA_ID,
    vacation: structuredClone(vacation),
  };
}
