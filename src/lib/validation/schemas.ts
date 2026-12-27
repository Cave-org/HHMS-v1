import { z } from "zod";
import { REQUEST_CATEGORIES } from "@/lib/domain/types";
import { formatCedis } from "@/lib/format";
import { email, ghanaPhone, id, newPassword, text } from "./common";

/* ---------- Auth ---------- */

/** Student ID (8–10 digits) or email address. */
export const loginIdentifier = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your student ID or email.")
  .max(254, "That's too long.")
  .refine(
    (v) => /^\d{8,10}$/.test(v) || z.email().safeParse(v).success,
    "Enter a student ID (8 to 10 digits) or an email address.",
  );

export const loginSchema = z.object({
  identifier: loginIdentifier,
  // Never apply "new password" rules at login: old passwords must still work.
  password: z.string().min(1, "Enter your password.").max(128, "Use at most 128 characters."),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .min(16, "This reset link is invalid or incomplete.")
      .max(512, "This reset link is invalid.")
      .regex(/^[A-Za-z0-9_-]+$/, "This reset link is invalid."),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords don't match." });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

/* ---------- Sign-up ---------- */

export const SIGNUP_LEVELS = ["Level 100", "Level 200", "Level 300", "Level 400", "Postgraduate"] as const;

/**
 * A new student's application. The sign-up form checks each step as you go;
 * this is the whole thing, as the server must check it. The document (student
 * ID card or admission letter) is sent alongside and checked with `checkUpload`.
 */
export const registerSchema = z.object({
  fullName: text({ min: 3, max: 80, label: "your full name" }).refine(
    (v) => v.split(/\s+/).length >= 2,
    "Enter your first and last name.",
  ),
  email,
  phone: ghanaPhone,
  password: newPassword,
  /** "current": enrolled now. "admitted": has an admission letter, starting soon. */
  status: z.enum(["current", "admitted"], "Choose the option that describes you."),
  institution: text({ min: 2, max: 120, label: "your school" }),
  /** Student ID, or the admission letter's reference number. */
  studentId: text({ min: 5, max: 30, label: "your student ID" }),
  programme: text({ min: 2, max: 80, label: "your programme" }),
  level: z.enum(SIGNUP_LEVELS, "Choose your level."),
  completionYear: z.string().regex(/^20\d{2}$/, "Choose your expected completion year."),
  confirm: z.literal(true, "Confirm that your details are correct."),
});
export type RegisterInput = z.infer<typeof registerSchema>;

/* ---------- Payments ---------- */

export const PAYMENT_METHODS = ["MTN MoMo", "Telecel Cash", "AT Money", "Card"] as const;

/**
 * A payment towards the student's balance. Limits depend on the account, so
 * this is a factory: pass the balance and the smallest part payment (both in pesewas).
 */
export function paymentSchema(limits: { balance: number; minimum: number }) {
  const { balance, minimum } = limits;
  const min = Math.min(minimum, balance);
  const range = `Enter an amount between ${formatCedis(min)} and ${formatCedis(balance)}.`;
  return z
    .object({
      amount: z
        .number("Enter an amount.")
        .int("Enter a whole amount.")
        .min(min, range)
        .max(balance, range),
      method: z.enum(PAYMENT_METHODS, "Choose how you'll pay."),
      phone: z.string().optional(),
    })
    .superRefine((v, ctx) => {
      if (v.method === "Card") return;
      const phone = ghanaPhone.safeParse(v.phone ?? "");
      if (!phone.success) {
        ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter the Mobile Money number to charge, like 024 000 0000." });
      }
    });
}
export type PaymentInput = z.infer<ReturnType<typeof paymentSchema>>;

/* ---------- Maintenance requests ---------- */

export const reportRequestSchema = z.object({
  category: z.enum(REQUEST_CATEGORIES, "Choose what kind of problem it is."),
  title: text({ min: 4, max: 80, label: "a short description" }),
  details: text({ max: 1000, label: "details" }).optional(),
  urgent: z.boolean(),
});
export type ReportRequestInput = z.infer<typeof reportRequestSchema>;

export const requestFollowUpSchema = z.object({
  requestId: id,
  note: text({ max: 500, label: "your note" }).optional(),
});

/* ---------- Booking ---------- */

export const bookingSchema = z.object({
  roomId: id,
  bedId: id,
  agreeToRules: z.literal(true, "Please agree to the hall rules to continue."),
});
export type BookingInput = z.infer<typeof bookingSchema>;

/* ---------- Profile and settings ---------- */

export const contactDetailsSchema = z.object({
  email,
  phone: ghanaPhone,
});
export type ContactDetailsInput = z.infer<typeof contactDetailsSchema>;

export const emergencyContactSchema = z.object({
  name: text({ min: 2, max: 80, label: "their name" }),
  relationship: text({ min: 2, max: 40, label: "how you're related" }),
  phone: ghanaPhone,
});
export type EmergencyContactInput = z.infer<typeof emergencyContactSchema>;

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password.").max(128),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords don't match." })
  .refine((v) => v.password !== v.current, { path: ["password"], message: "Choose a password you haven't used here." });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const notificationPreferencesSchema = z.object({
  email: z.boolean(),
  sms: z.boolean(),
});

/* ---------- Hall office (admin) ---------- */

export const NOTICE_TAGS = ["Office", "Maintenance", "Community"] as const;
export const ROOM_TYPES = ["Single", "2-in-a-room", "4-in-a-room"] as const;
export const AMENITIES = ["Ensuite", "With balcony", "Air-conditioned", "Wi-Fi"] as const;
export const FLOORS = ["Ground floor", "First floor", "Second floor", "Third floor"] as const;

/** The office asks a student to fix something before approval. */
export const requestChangesSchema = z.object({
  studentId: id,
  note: text({ min: 10, max: 500, label: "a note for the student" }),
});
export type RequestChangesInput = z.infer<typeof requestChangesSchema>;

export const bedServiceSchema = z.object({
  roomId: id,
  bedId: id,
  inService: z.boolean(),
});
export type BedServiceInput = z.infer<typeof bedServiceSchema>;

export const createRoomSchema = z.object({
  id: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]-\d{3}$/, "Use the block letter and room number, like A-215."),
  floor: z.enum(FLOORS, "Choose a floor."),
  type: z.enum(ROOM_TYPES, "Choose a room type."),
  /** In pesewas. */
  pricePerSemester: z
    .number("Enter the price per semester.")
    .int("Enter a whole amount.")
    .min(50_000, "The price must be at least GH₵ 500.")
    .max(5_000_000, "The price can be at most GH₵ 50,000."),
  amenities: z.array(z.enum(AMENITIES)).max(AMENITIES.length),
});
export type CreateRoomInput = z.infer<typeof createRoomSchema>;

export const extendHoldSchema = z.object({
  bookingId: id,
  days: z.number().int().min(1, "Extend by 1 to 7 days.").max(7, "Extend by 1 to 7 days."),
});
export type ExtendHoldInput = z.infer<typeof extendHoldSchema>;

export const assignRequestSchema = z.object({
  requestId: id,
  staffId: id,
});
export type AssignRequestInput = z.infer<typeof assignRequestSchema>;

export const requestUpdateSchema = z
  .object({
    requestId: id,
    status: z.enum(["in_progress", "resolved"], "Choose a status."),
    note: text({ max: 500, label: "the update" }).optional(),
  })
  .refine((v) => v.status !== "resolved" || (v.note?.length ?? 0) >= 4, {
    path: ["note"],
    message: "Say what was done, so the student knows.",
  });
export type RequestUpdateInput = z.infer<typeof requestUpdateSchema>;

export const noticeSchema = z.object({
  title: text({ min: 4, max: 80, label: "a title" }),
  body: text({ min: 10, max: 1000, label: "the message" }),
  tag: z.enum(NOTICE_TAGS, "Choose a category."),
  /** When it happens, for the calendar. Optional: not every notice is about a day. */
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date, or leave it empty.")
    .optional(),
});
export type NoticeInput = z.infer<typeof noticeSchema>;

/* ---------- Vacation stays ---------- */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");

export const VACATION_REASONS = ["Internship or work", "Resits or classes", "Travel home is difficult", "Other"] as const;

/** A resident asking to stay over the break. The dates must also fit the vacation period (checked with it). */
export const vacationRequestSchema = z
  .object({
    startDate: isoDate,
    endDate: isoDate,
    reason: z.enum(VACATION_REASONS, "Choose why you're staying."),
    details: text({ max: 300, label: "more details" }).optional(),
  })
  .refine((v) => v.endDate > v.startDate, {
    path: ["endDate"],
    message: "The day you leave must be after the day you arrive.",
  });
export type VacationRequestInput = z.infer<typeof vacationRequestSchema>;

/** The office accepting a request, optionally with different dates. */
export const vacationAcceptSchema = z
  .object({
    stayId: id,
    startDate: isoDate.optional(),
    endDate: isoDate.optional(),
    note: text({ max: 300, label: "the note" }).optional(),
  })
  .refine((v) => (v.startDate === undefined) === (v.endDate === undefined), {
    path: ["endDate"],
    message: "Change both dates, or neither.",
  })
  .refine((v) => !v.startDate || !v.endDate || v.endDate > v.startDate, {
    path: ["endDate"],
    message: "The day they leave must be after the day they arrive.",
  });
export type VacationAcceptInput = z.infer<typeof vacationAcceptSchema>;

/** Declining or cancelling needs a reason the student will see. */
export const vacationReasonSchema = z.object({
  stayId: id,
  reason: text({ min: 6, max: 300, label: "a reason for the student" }),
});
export type VacationReasonInput = z.infer<typeof vacationReasonSchema>;
