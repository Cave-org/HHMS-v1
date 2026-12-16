// SAMPLE DATA for the student dashboard.
// Replace with the logged-in student's real data once the backend is ready.

export type PaymentMethod = "MTN MoMo" | "Telecel Cash" | "AT Money" | "Card";

export type Payment = {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  status: "Successful" | "Pending" | "Failed";
  /** Semester the payment counts towards. Defaults to the current one. */
  term?: string;
};

export type RequestStatus = "open" | "in-progress" | "resolved";

export type MaintenanceRequest = {
  id: string;
  title: string;
  category: string;
  date: string;
  status: RequestStatus;
  assignee?: string;
  urgent?: boolean;
  details?: string;
  updated?: string;
};

export type Notice = {
  id: string;
  title: string;
  body: string;
  date: string;
  tag: "Maintenance" | "Office" | "Community";
  unread: boolean;
};

export const student = {
  firstName: "Ama",
  fullName: "Ama Serwaa Boateng",
  initials: "AB",
  studentId: "10987654",
  programme: "BSc Information Technology",
  level: "Level 300",
  school: "University of Ghana",
  email: "ama@example.com",
  phone: "024 000 0000",
};

export const room = {
  id: "A-204",
  block: "A",
  floor: "Second floor",
  type: "2-in-a-room",
  amenities: ["Ensuite", "Wi-Fi", "Study desk"],
  since: "Aug 2026",
  photo: "photo-1648668425549-84b695d2ec2a",
  roommate: { name: "Efua Mensah", initials: "EM", programme: "BA Economics, Level 300" },
  bed: "Bed 2, by the window",
  keyNumber: "A-204-2",
  moveOut: "May 2027",
  facilities: ["Shared kitchen on each floor", "Laundry room, ground floor", "Quiet study room, Block A", "24-hour security at the gate"],
  rules: [
    "Visitors sign in at the office and leave by 10pm.",
    "Quiet hours run from 10pm to 6am.",
    "No cooking appliances in rooms. Use the floor kitchen.",
    "Report damage within 24 hours so it isn't charged to you.",
  ],
};

export const office = {
  name: "Hall office, Block A",
  warden: "Mr. Kwame Asante",
  phone: "+233 00 000 0000",
  email: "office@harmony.example",
  hours: "Mon to Sat, 8am to 6pm",
};

export const billing = {
  period: "Second semester 2026/27",
  total: 4200,
  paid: 2400,
  dueDate: "15 Jan 2027",
  breakdown: [
    { label: "Accommodation", amount: 3600 },
    { label: "Utilities (water and power)", amount: 400 },
    { label: "Maintenance levy", amount: 200 },
  ],
};

export const initialPayments: Payment[] = [
  { id: "PAY-8821", date: "12 Dec 2026", amount: 1200, method: "MTN MoMo", status: "Successful", term: "Second semester 2026/27" },
  { id: "PAY-8607", date: "28 Nov 2026", amount: 1200, method: "Card", status: "Successful", term: "Second semester 2026/27" },
  { id: "PAY-8115", date: "20 Aug 2026", amount: 2200, method: "MTN MoMo", status: "Successful", term: "First semester 2026/27" },
  { id: "PAY-7980", date: "4 Aug 2026", amount: 2000, method: "Telecel Cash", status: "Successful", term: "First semester 2026/27" },
];

export const initialRequests: MaintenanceRequest[] = [
  {
    id: "REQ-110",
    title: "Wardrobe door hinge is loose",
    category: "Furniture",
    date: "14 Dec 2026",
    status: "open",
    details: "The left door of the wardrobe drops when opened.",
    updated: "Received by the hall office",
  },
  {
    id: "REQ-104",
    title: "Leaking tap in the washroom",
    category: "Plumbing",
    date: "10 Dec 2026",
    status: "in-progress",
    assignee: "Yaw",
    details: "The cold tap drips all night, even when closed tight.",
    updated: "Yaw is waiting on a new washer, due 18 Dec",
  },
  {
    id: "REQ-097",
    title: "Ceiling fan not working",
    category: "Electrical",
    date: "2 Dec 2026",
    status: "resolved",
    assignee: "Kojo",
    details: "Fan stopped turning on after the power cut.",
    updated: "Fixed on 4 Dec. Fan regulator replaced",
  },
  {
    id: "REQ-081",
    title: "Window latch broken",
    category: "Furniture",
    date: "18 Nov 2026",
    status: "resolved",
    assignee: "Yaw",
    updated: "Fixed on 19 Nov",
  },
];

export const initialNotices: Notice[] = [
  {
    id: "N-31",
    title: "Water off in Block A on Friday",
    body: "Water will be off from 9am to 1pm while the tanks are cleaned. Please store some water the night before.",
    date: "14 Dec",
    tag: "Maintenance",
    unread: true,
  },
  {
    id: "N-30",
    title: "Second semester fees",
    body: "Fees for the second semester are due by 15 January. You can pay in parts from your dashboard.",
    date: "11 Dec",
    tag: "Office",
    unread: true,
  },
  {
    id: "N-28",
    title: "Quiet hours during exams",
    body: "Quiet hours run from 8pm to 7am until exams end. Thank you for keeping the floors calm.",
    date: "5 Dec",
    tag: "Community",
    unread: false,
  },
  {
    id: "N-24",
    title: "Fire drill on Wednesday",
    body: "There will be a short fire drill at 4pm. Please leave by the nearest stairs and gather at the front car park.",
    date: "27 Nov",
    tag: "Office",
    unread: false,
  },
  {
    id: "N-21",
    title: "Block A football match",
    body: "Block A plays Block C on Saturday at 5pm on the main pitch. Come and support.",
    date: "20 Nov",
    tag: "Community",
    unread: false,
  },
];

export function cedis(n: number) {
  return "GH₵ " + n.toLocaleString("en-US");
}

export const today = "16 Dec 2026";
