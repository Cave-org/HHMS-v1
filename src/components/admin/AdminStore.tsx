"use client";

/**
 * Hall office state: the single source of truth for every /admin screen.
 *
 * Same rules as the student `DashboardStore`:
 * - Loads everything once through `adminApi().getSnapshot()`.
 * - Every change goes through the API, and the screen shows what the API
 *   returns. Nothing is changed locally first.
 * - Screens never call the API directly.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ApiError, adminApi, errorMessage, type ApiErrorCode } from "@/lib/api";
import type { AdminSnapshot } from "@/lib/domain/admin";
import type {
  AssignRequestInput,
  CreateRoomInput,
  NoticeInput,
  RequestChangesInput,
  RequestUpdateInput,
  VacationAcceptInput,
  VacationReasonInput,
} from "@/lib/validation/schemas";
import Toast, { type ToastMessage, type ToastTone } from "@/components/ui/Toast";
import { formatCedis } from "@/lib/format";

type LoadStatus = "loading" | "error" | "ready";

/** Numbers the office keeps an eye on. Money in pesewas. */
export type AdminCounts = {
  /** Applications waiting for a decision. */
  pending: number;
  /** Students who were asked to fix something. */
  actionRequired: number;
  /** Booked beds waiting for a deposit. */
  holds: number;
  /** Holds that end today or have already ended. */
  holdsEnding: number;
  /** Requests nobody has been given yet. */
  unassigned: number;
  /** Open or in-progress requests. */
  openRequests: number;
  urgentOpen: number;
  /** Beds people live in or have booked. */
  bedsTaken: number;
  /** Beds students can live in (not out of service). */
  bedsInService: number;
  outstanding: number;
  collected: number;
  /** Students who still owe this semester. */
  owing: number;
  /** Vacation stay requests waiting for an answer. */
  vacationRequests: number;
};

type Store = {
  status: LoadStatus;
  data: AdminSnapshot | null;
  loadError: string | null;
  /** Why loading failed, e.g. "forbidden" when a student opens /admin. */
  loadErrorCode: ApiErrorCode | null;
  reload: () => void;
  clearSession: () => void;
  counts: AdminCounts;
  /** Today as an ISO date, for comparing with holds and due dates. */
  today: string;

  /* Actions: they show a success message and throw on failure, so forms can show the error in place. */
  approveStudent: (studentId: string) => Promise<void>;
  requestStudentChanges: (input: RequestChangesInput) => Promise<void>;
  createRoom: (input: CreateRoomInput) => Promise<void>;
  setBedService: (roomId: string, bedId: string, inService: boolean) => Promise<void>;
  extendHold: (bookingId: string, days: number) => Promise<void>;
  releaseBooking: (bookingId: string) => Promise<void>;
  sendPaymentReminder: (studentId: string) => Promise<void>;
  assignRequest: (input: AssignRequestInput) => Promise<void>;
  updateRequest: (input: RequestUpdateInput) => Promise<void>;
  createNotice: (input: NoticeInput) => Promise<void>;
  deleteNotice: (noticeId: string) => Promise<void>;
  acceptVacationStay: (input: VacationAcceptInput) => Promise<void>;
  declineVacationStay: (input: VacationReasonInput) => Promise<void>;
  cancelVacationStay: (input: VacationReasonInput) => Promise<void>;
  checkInVacationStay: (stayId: string) => Promise<void>;
  checkOutVacationStay: (stayId: string) => Promise<void>;

  /** For one-click buttons: runs an action and shows any failure as a message. True if it worked. */
  attempt: (action: () => Promise<void>) => Promise<boolean>;
  notify: (message: string, tone?: ToastTone) => void;
};

const AdminContext = createContext<Store | null>(null);

export function useAdmin(): Store {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>.");
  return ctx;
}

const isoToday = () => new Date().toISOString().slice(0, 10);

function countsFor(data: AdminSnapshot | null, today: string): AdminCounts {
  const empty: AdminCounts = {
    pending: 0, actionRequired: 0, holds: 0, holdsEnding: 0, unassigned: 0, openRequests: 0,
    urgentOpen: 0, bedsTaken: 0, bedsInService: 0, outstanding: 0, collected: 0, owing: 0,
    vacationRequests: 0,
  };
  if (!data) return empty;
  const live = data.requests.filter((r) => r.status === "open" || r.status === "in_progress");
  const beds = data.rooms.flatMap((r) => r.beds);
  const holds = data.bookings.filter((b) => b.status === "awaiting_payment");
  return {
    pending: data.students.filter((s) => s.status === "pending_review").length,
    actionRequired: data.students.filter((s) => s.status === "action_required").length,
    holds: holds.length,
    holdsEnding: holds.filter((b) => b.holdUntil <= today).length,
    unassigned: live.filter((r) => !r.assignee).length,
    openRequests: live.length,
    urgentOpen: live.filter((r) => r.urgent).length,
    bedsTaken: beds.filter((b) => b.state === "occupied" || b.state === "held").length,
    bedsInService: beds.filter((b) => b.state !== "out_of_service").length,
    outstanding: data.students.reduce((sum, s) => sum + s.balance, 0),
    collected: data.payments
      .filter((p) => p.term === data.period && p.status === "Successful")
      .reduce((sum, p) => sum + p.amount, 0),
    owing: data.students.filter((s) => s.balance > 0).length,
    vacationRequests: data.vacationStays.filter((v) => v.status === "requested").length,
  };
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [data, setData] = useState<AdminSnapshot | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadErrorCode, setLoadErrorCode] = useState<ApiErrorCode | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadId = useRef(0);
  // Set once data arrives (never during prerender, where "today" would be the build date).
  const [today, setToday] = useState("");

  const load = useCallback(() => {
    const id = ++loadId.current;
    adminApi()
      .getSnapshot()
      .then((snapshot) => {
        if (id !== loadId.current) return;
        setToday(isoToday());
        setData(snapshot);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (id !== loadId.current) return;
        // Session ended: keep showing the loading state while we go to the log-in page.
        if (err instanceof ApiError && err.code === "unauthorized") return;
        setLoadError(errorMessage(err));
        setLoadErrorCode(err instanceof ApiError ? err.code : null);
        setStatus("error");
      });
  }, []);

  useEffect(() => {
    load();
    return () => {
      loadId.current += 1;
    };
  }, [load]);

  const reload = useCallback(() => {
    setStatus("loading");
    setLoadError(null);
    setLoadErrorCode(null);
    setData(null);
    load();
  }, [load]);

  const clearSession = useCallback(() => {
    loadId.current += 1;
    setData(null);
    setStatus("loading");
    setLoadError(null);
    setToast(null);
  }, []);

  const notify = useCallback((message: string, tone: ToastTone = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = setTimeout(() => setToast(null), tone === "error" ? 7000 : 4500);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const value = useMemo<Store>(() => {
    /** Run a change, show what the server sent back, then confirm it in words. */
    const change = async (call: () => Promise<AdminSnapshot>, done: (s: AdminSnapshot) => string) => {
      const snapshot = await call();
      setData(snapshot);
      notify(done(snapshot));
    };
    const nameOf = (s: AdminSnapshot, id: string) => s.students.find((x) => x.id === id)?.fullName ?? "the student";
    const stayName = (s: AdminSnapshot, id: string) => s.vacationStays.find((v) => v.id === id)?.student.name ?? "the student";

    return {
      status,
      data,
      loadError,
      loadErrorCode,
      reload,
      clearSession,
      counts: countsFor(data, today),
      today,

      approveStudent: (id) => change(() => adminApi().approveStudent(id), (s) => `${nameOf(s, id)} is approved and can book a room`),
      requestStudentChanges: (input) =>
        change(() => adminApi().requestStudentChanges(input), (s) => `Note sent to ${nameOf(s, input.studentId)}`),
      createRoom: (input) => change(() => adminApi().createRoom(input), () => `Room ${input.id.toUpperCase()} added`),
      setBedService: (roomId, bedId, inService) =>
        change(
          () => adminApi().setBedService({ roomId, bedId, inService }),
          () => (inService ? "Bed is back in service" : "Bed taken out of service"),
        ),
      extendHold: (bookingId, days) =>
        change(() => adminApi().extendHold({ bookingId, days }), () => `Hold extended by ${days} ${days === 1 ? "day" : "days"}`),
      releaseBooking: (bookingId) => change(() => adminApi().releaseBooking(bookingId), () => `Booking ${bookingId} released. The bed is free.`),
      sendPaymentReminder: (studentId) =>
        change(() => adminApi().sendPaymentReminder(studentId), (s) => {
          const st = s.students.find((x) => x.id === studentId);
          return st ? `Reminder sent to ${st.fullName} for ${formatCedis(st.balance)}` : "Reminder sent";
        }),
      assignRequest: (input) =>
        change(() => adminApi().assignRequest(input), (s) => {
          const who = s.staff.find((m) => m.id === input.staffId)?.name ?? "staff";
          return `Request ${input.requestId} assigned to ${who}`;
        }),
      updateRequest: (input) =>
        change(
          () => adminApi().updateRequest(input),
          () => (input.status === "resolved" ? `Request ${input.requestId} marked as fixed` : `Request ${input.requestId} updated`),
        ),
      createNotice: (input) => change(() => adminApi().createNotice(input), () => "Notice posted to all students"),
      deleteNotice: (id) => change(() => adminApi().deleteNotice(id), () => "Notice removed"),
      acceptVacationStay: (input) =>
        change(() => adminApi().acceptVacationStay(input), (s) => `Vacation stay accepted for ${stayName(s, input.stayId)}`),
      declineVacationStay: (input) =>
        change(() => adminApi().declineVacationStay(input), (s) => `Vacation stay declined for ${stayName(s, input.stayId)}`),
      cancelVacationStay: (input) =>
        change(() => adminApi().cancelVacationStay(input), (s) => `Vacation stay cancelled for ${stayName(s, input.stayId)}`),
      checkInVacationStay: (id) => change(() => adminApi().checkInVacationStay(id), (s) => `${stayName(s, id)} checked in`),
      checkOutVacationStay: (id) => change(() => adminApi().checkOutVacationStay(id), (s) => `${stayName(s, id)} checked out`),

      attempt: async (action) => {
        try {
          await action();
          return true;
        } catch (err) {
          notify(errorMessage(err), "error");
          return false;
        }
      },
      notify,
    };
  }, [status, data, loadError, loadErrorCode, reload, clearSession, notify, today]);

  return (
    <AdminContext.Provider value={value}>
      {children}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </AdminContext.Provider>
  );
}
