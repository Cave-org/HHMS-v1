// SAMPLE DATA for the student dashboard.
// Replace with the logged-in student's real data once the backend is ready.

export type PaymentMethod = "MTN MoMo" | "Telecel Cash" | "AT Money" | "Card";

export type Payment = {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  status: "Successful" | "Pending" | "Failed";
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
};

export const billing = {
  period: "Second semester 2026/27",
  total: 4200,
  paid: 2400,
  dueDate: "15 Jan 2027",
};

export const initialPayments: Payment[] = [
  { id: "PAY-8821", date: "12 Dec 2026", amount: 1200, method: "MTN MoMo", status: "Successful" },
  { id: "PAY-8607", date: "28 Nov 2026", amount: 1200, method: "Card", status: "Successful" },
  { id: "PAY-8115", date: "20 Aug 2026", amount: 4200, method: "MTN MoMo", status: "Successful" },
];

export const initialRequests: MaintenanceRequest[] = [
  { id: "REQ-110", title: "Wardrobe door hinge is loose", category: "Furniture", date: "14 Dec 2026", status: "open" },
  { id: "REQ-104", title: "Leaking tap in the washroom", category: "Plumbing", date: "10 Dec 2026", status: "in-progress", assignee: "Yaw" },
  { id: "REQ-097", title: "Ceiling fan not working", category: "Electrical", date: "2 Dec 2026", status: "resolved", assignee: "Kojo" },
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
];

export function cedis(n: number) {
  return "GH₵ " + n.toLocaleString("en-US");
}

export const today = "16 Dec 2026";
