/**
 * SAMPLE DATA for the mock adapter only. Nothing outside `src/lib/api/mock`
 * may import this file: screens get data through `@/lib/api`.
 *
 * Money is in pesewas (GH₵ 1 = 100).
 */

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
} from "@/lib/domain/types";

export const CURRENT_PERIOD = "Second semester 2026/27";
export const UTILITIES = 40_000;
export const MAINTENANCE_LEVY = 20_000;
/** Smallest first payment that confirms a booking. */
export const BOOKING_DEPOSIT = 100_000;
/** Smallest part payment once a student has a room. */
export const MIN_PART_PAYMENT = 10_000;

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

function beds(roomId: string, count: number, taken: number[]): RoomListing["beds"] {
  const labels = count === 1 ? ["The bed"] : Array.from({ length: count }, (_, i) => `Bed ${i + 1}`);
  return labels.map((label, i) => ({ id: `${roomId}-b${i + 1}`, label, available: !taken.includes(i + 1) }));
}

export function seedRooms(): RoomListing[] {
  return [
    { id: "A-204", block: "A", floor: "Second floor", type: "2-in-a-room", amenities: ["Ensuite"], pricePerSemester: 360_000, photo: "photo-1648668425549-84b695d2ec2a", photoAlt: "Bright bedroom with a cosy bed, lamp and soft pillows", beds: beds("A-204", 2, [1, 2]) },
    { id: "A-210", block: "A", floor: "Second floor", type: "2-in-a-room", amenities: ["Ensuite", "Wi-Fi"], pricePerSemester: 380_000, photo: "photo-1648668425549-84b695d2ec2a", photoAlt: "Bright two-bed room with a desk", beds: beds("A-210", 2, [1]) },
    { id: "B-112", block: "B", floor: "First floor", type: "Single", amenities: ["With balcony"], pricePerSemester: 680_000, photo: "photo-1629140727571-9b5c6f6267b4", photoAlt: "Calm single room with a low bed and long curtains", beds: beds("B-112", 1, []) },
    { id: "C-305", block: "C", floor: "Third floor", type: "4-in-a-room", amenities: ["Wi-Fi"], pricePerSemester: 290_000, photo: "photo-1600054648630-e10e710825f6", photoAlt: "Warm room with a terracotta wall and framed art", beds: beds("C-305", 4, [1, 3]) },
    { id: "D-118", block: "D", floor: "First floor", type: "Single", amenities: ["Air-conditioned", "Ensuite"], pricePerSemester: 750_000, beds: beds("D-118", 1, [1]) },
  ];
}

export function seedStudent(overrides: Partial<Student> = {}): Student {
  return {
    id: "stu_01",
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

export function billingFor(listing: Pick<RoomListing, "pricePerSemester">): Billing {
  return {
    period: CURRENT_PERIOD,
    total: listing.pricePerSemester + UTILITIES + MAINTENANCE_LEVY,
    dueDate: "2027-01-15",
    breakdown: [
      { label: "Accommodation", amount: listing.pricePerSemester },
      { label: "Utilities (water and power)", amount: UTILITIES },
      { label: "Maintenance levy", amount: MAINTENANCE_LEVY },
    ],
    minimumPayment: MIN_PART_PAYMENT,
  };
}

export function assignmentFor(listing: RoomListing, bedLabel: string, since: string): RoomAssignment {
  return {
    roomId: listing.id,
    block: listing.block,
    floor: listing.floor,
    type: listing.type,
    amenities: [...listing.amenities],
    photo: listing.photo,
    bedLabel,
    keyNumber: `${listing.id}-${bedLabel.replace(/\D/g, "") || "1"}`,
    since,
    moveOut: "2027-05-31",
    roommates:
      listing.id === "A-204" ? [{ name: "Efua Mensah", programme: "BA Economics, Level 300" }] : [],
  };
}

const residentPayments: Payment[] = [
  { id: "PAY-8821", date: "2026-12-12", amount: 120_000, method: "MTN MoMo", status: "Successful", term: CURRENT_PERIOD },
  { id: "PAY-8607", date: "2026-11-28", amount: 120_000, method: "Card", status: "Successful", term: CURRENT_PERIOD },
  { id: "PAY-8115", date: "2026-08-20", amount: 220_000, method: "MTN MoMo", status: "Successful", term: "First semester 2026/27" },
  { id: "PAY-7980", date: "2026-08-04", amount: 200_000, method: "Telecel Cash", status: "Successful", term: "First semester 2026/27" },
];

const residentRequests: MaintenanceRequest[] = [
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
    updates: [{ at: "2026-12-14T09:12:00Z", text: "Request received by the hall office.", by: "office" }],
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
      { at: "2026-12-10T18:40:00Z", text: "Request received by the hall office.", by: "office" },
      { at: "2026-12-11T10:05:00Z", text: "Assigned to Yaw (plumbing).", by: "office" },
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
      { at: "2026-12-02T07:55:00Z", text: "Request received by the hall office.", by: "office" },
      { at: "2026-12-02T09:00:00Z", text: "Assigned to Kojo (electrical).", by: "office" },
      { at: "2026-12-04T15:20:00Z", text: "Fixed. Fan regulator replaced.", by: "staff" },
    ],
  },
];

const notices: Notice[] = [
  { id: "N-31", title: "Water off in Block A on Friday", body: "Water will be off from 9am to 1pm while the tanks are cleaned. Please store some water the night before.", date: "2026-12-14", tag: "Maintenance", unread: true },
  { id: "N-30", title: "Second semester fees", body: "Fees for the second semester are due by 15 January. You can pay in parts from your dashboard.", date: "2026-12-11", tag: "Office", unread: true },
  { id: "N-28", title: "Quiet hours during exams", body: "Quiet hours run from 8pm to 7am until exams end. Thank you for keeping the floors calm.", date: "2026-12-05", tag: "Community", unread: false },
  { id: "N-24", title: "Fire drill on Wednesday", body: "There will be a short fire drill at 4pm. Please leave by the nearest stairs and gather at the front car park.", date: "2026-11-27", tag: "Office", unread: false },
  { id: "N-21", title: "Block A football match", body: "Block A plays Block C on Saturday at 5pm on the main pitch. Come and support.", date: "2026-11-20", tag: "Community", unread: false },
];

/* ---------- Scenarios: preview every state of the dashboard ---------- */

export const SCENARIOS = {
  resident: "Resident (has a room)",
  awaiting_payment: "Booked, deposit not paid",
  approved_no_room: "Approved, no room yet",
  pending_review: "Waiting for approval",
  action_required: "Needs a new document",
} as const;
export type Scenario = keyof typeof SCENARIOS;

export type MockState = DashboardSnapshot & { rooms: RoomListing[] };

export function seedState(scenario: Scenario): MockState {
  const rooms = seedRooms();
  const a204 = rooms.find((r) => r.id === "A-204")!;
  const base = { hall, notices: structuredClone(notices), rooms };

  switch (scenario) {
    case "resident":
      return {
        ...base,
        student: seedStudent(),
        booking: {
          id: "BKG-2201",
          roomId: "A-204",
          bedId: "A-204-b2",
          bedLabel: "Bed 2",
          period: CURRENT_PERIOD,
          status: "confirmed",
          createdAt: "2026-08-02T10:00:00Z",
          holdUntil: "2026-08-05",
          deposit: BOOKING_DEPOSIT,
        } satisfies Booking,
        room: assignmentFor(a204, "Bed 2", "2026-08-15"),
        billing: billingFor(a204),
        payments: structuredClone(residentPayments),
        requests: structuredClone(residentRequests),
      };
    case "awaiting_payment": {
      const listing = rooms.find((r) => r.id === "A-210")!;
      listing.beds[1].available = false;
      return {
        ...base,
        student: seedStudent(),
        booking: {
          id: "BKG-2290",
          roomId: listing.id,
          bedId: listing.beds[1].id,
          bedLabel: listing.beds[1].label,
          period: CURRENT_PERIOD,
          status: "awaiting_payment",
          createdAt: "2026-12-16T10:00:00Z",
          holdUntil: "2026-12-19",
          deposit: BOOKING_DEPOSIT,
        },
        room: null,
        billing: billingFor(listing),
        payments: [],
        requests: [],
      };
    }
    case "approved_no_room":
      return { ...base, student: seedStudent(), booking: null, room: null, billing: null, payments: [], requests: [] };
    case "pending_review":
      return {
        ...base,
        student: seedStudent({ status: "pending_review", studentIdDocument: "in_review" }),
        booking: null,
        room: null,
        billing: null,
        payments: [],
        requests: [],
      };
    case "action_required":
      return {
        ...base,
        student: seedStudent({
          status: "action_required",
          studentIdDocument: "rejected",
          statusNote: "Your student ID photo is too blurry to read. Please upload a clearer photo of the front of the card.",
        }),
        booking: null,
        room: null,
        billing: null,
        payments: [],
        requests: [],
      };
  }
}
