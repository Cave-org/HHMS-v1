"use client";

/**
 * Dashboard state: the single source of truth for every dashboard screen.
 *
 * - Loads everything once through `studentApi().getDashboard()`.
 * - Every change goes through the API first; local state is only updated
 *   from what the API returns (or rolled back if an optimistic update fails).
 * - Screens read `data` (null while loading or after an error) and call the
 *   actions below. They never call the API directly, so this is the one place
 *   to add caching, retries or real-time updates later.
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
import { ApiError, errorMessage, studentApi } from "@/lib/api";
import type {
  DashboardSnapshot,
  MaintenanceRequest,
  Payment,
  PaymentMethod,
  RoomListing,
  Student,
} from "@/lib/domain/types";
import { downloadTextFile, receiptFilename, receiptText } from "@/lib/receipt";
import type {
  BookingInput,
  ChangePasswordInput,
  ContactDetailsInput,
  EmergencyContactInput,
  PaymentInput,
  VacationRequestInput,
  ReportRequestInput,
} from "@/lib/validation/schemas";
import Toast, { type ToastMessage, type ToastTone } from "@/components/ui/Toast";
import PayDialog from "./PayDialog";
import ReportDialog from "./ReportDialog";

type LoadStatus = "loading" | "error" | "ready";

/** What the current student is allowed to do right now. */
export type Permissions = {
  canBook: boolean;
  canPay: boolean;
  canReport: boolean;
};

type Store = {
  status: LoadStatus;
  /** Null until loaded. Screens show their skeleton while it's null. */
  data: DashboardSnapshot | null;
  loadError: string | null;
  reload: () => void;
  /** Forget everything about the current student (on log out). */
  clearSession: () => void;

  /* Derived values (all money in pesewas) */
  paid: number;
  balance: number;
  unreadCount: number;
  permissions: Permissions;

  /* Actions: they throw on failure so forms can show the message in place. */
  listRooms: () => Promise<RoomListing[]>;
  /** Starts a payment; it stays "Pending" until `checkPayment` says otherwise. */
  startPayment: (input: PaymentInput) => Promise<Payment>;
  /** Asks for the payment's latest status and refreshes the dashboard with it. */
  checkPayment: (paymentId: string) => Promise<Payment>;
  requestVacationStay: (input: VacationRequestInput) => Promise<void>;
  cancelVacationStay: (stayId: string) => Promise<void>;
  startVacationPayment: (stayId: string, input: { method: PaymentMethod; phone?: string }) => Promise<Payment>;
  /** Opens the pay dialog for an accepted vacation stay. */
  openVacationPay: (stayId: string) => void;
  book: (input: BookingInput) => Promise<void>;
  cancelBooking: () => Promise<void>;
  reportProblem: (input: ReportRequestInput, photo: File | null) => Promise<MaintenanceRequest>;
  cancelRequest: (id: string) => Promise<void>;
  confirmFixed: (id: string, fixed: boolean) => Promise<void>;
  saveContactDetails: (input: ContactDetailsInput) => Promise<void>;
  saveEmergencyContact: (input: EmergencyContactInput) => Promise<void>;
  saveNotifications: (input: Student["notifications"]) => Promise<void>;
  uploadStudentId: (file: File) => Promise<void>;
  changePassword: (input: ChangePasswordInput) => Promise<void>;

  /* Fire-and-forget actions: they report failures with a toast. */
  markNoticesRead: (ids: string[]) => void;

  /* UI helpers */
  openPay: () => void;
  openReport: () => void;
  notify: (message: string, tone?: ToastTone) => void;
  downloadReceipt: (payment: Payment) => void;
};

const DashboardContext = createContext<Store | null>(null);

export function useDashboard(): Store {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside <DashboardProvider>.");
  return ctx;
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [data, setData] = useState<DashboardSnapshot | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [payStayId, setPayStayId] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Ignore responses from a load that a newer load (or unmount) has replaced.
  const loadId = useRef(0);

  const load = useCallback(() => {
    const id = ++loadId.current;
    studentApi()
      .getDashboard()
      .then((snapshot) => {
        if (id !== loadId.current) return;
        setData(snapshot);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (id !== loadId.current) return;
        // Session ended: keep showing the loading state while we go to the log-in page.
        if (err instanceof ApiError && err.code === "unauthorized") return;
        setLoadError(errorMessage(err));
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
    setData(null);
    load();
  }, [load]);

  const clearSession = useCallback(() => {
    loadId.current += 1; // ignore any load still in flight
    setData(null);
    setStatus("loading");
    setLoadError(null);
    setPayOpen(false);
    setReportOpen(false);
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

  /** Apply a change to loaded data. No-op while nothing is loaded. */
  const update = useCallback((fn: (d: DashboardSnapshot) => DashboardSnapshot) => {
    setData((d) => (d ? fn(d) : d));
  }, []);

  const replaceRequest = useCallback(
    (r: MaintenanceRequest) =>
      update((d) => ({ ...d, requests: d.requests.map((x) => (x.id === r.id ? r : x)) })),
    [update],
  );

  const setStudent = useCallback((student: Student) => update((d) => ({ ...d, student })), [update]);

  const value = useMemo<Store>(() => {
    const paid =
      data && data.billing
        ? data.payments
            .filter((p) => p.term === data.billing!.period && p.status === "Successful")
            .reduce((sum, p) => sum + p.amount, 0)
        : 0;
    const balance = data?.billing ? Math.max(0, data.billing.total - paid) : 0;
    const approved = data?.student.status === "approved";

    return {
      status,
      data,
      loadError,
      reload,
      clearSession,
      paid,
      balance,
      unreadCount: data ? data.notices.filter((n) => n.unread).length : 0,
      permissions: {
        canBook: approved && !data?.booking,
        canPay: approved && Boolean(data?.billing) && balance > 0,
        canReport: approved && Boolean(data?.room),
      },

      listRooms: () => studentApi().listRooms(),
      startPayment: async (input) => {
        const payment = await studentApi().startPayment(input);
        update((d) => ({ ...d, payments: [payment, ...d.payments] }));
        return payment;
      },
      checkPayment: async (paymentId) => {
        const { payment, dashboard } = await studentApi().checkPayment(paymentId);
        setData(dashboard);
        return payment;
      },
      book: async (input) => {
        setData(await studentApi().createBooking(input));
      },
      cancelBooking: async () => {
        setData(await studentApi().cancelBooking());
      },
      reportProblem: async (input, photo) => {
        const request = await studentApi().createRequest(input, photo);
        update((d) => ({ ...d, requests: [request, ...d.requests] }));
        return request;
      },
      cancelRequest: async (id) => replaceRequest(await studentApi().cancelRequest(id)),
      confirmFixed: async (id, fixed) => replaceRequest(await studentApi().confirmRequestFixed(id, fixed)),
      saveContactDetails: async (input) => setStudent(await studentApi().updateContactDetails(input)),
      saveEmergencyContact: async (input) => setStudent(await studentApi().updateEmergencyContact(input)),
      saveNotifications: async (input) => setStudent(await studentApi().updateNotificationPreferences(input)),
      uploadStudentId: async (file) => setStudent(await studentApi().uploadStudentId(file)),
      changePassword: (input) => studentApi().changePassword(input),

      markNoticesRead: (ids) => {
        if (!data || ids.length === 0) return;
        const before = data.notices;
        const set = new Set(ids);
        // Optimistic: mark read now, roll back if the server refuses.
        update((d) => ({ ...d, notices: d.notices.map((n) => (set.has(n.id) ? { ...n, unread: false } : n)) }));
        studentApi()
          .markNoticesRead(ids)
          .catch((err: unknown) => {
            update((d) => ({ ...d, notices: before }));
            notify(errorMessage(err), "error");
          });
      },

      openPay: () => {
        setPayStayId(null);
        setPayOpen(true);
      },
      openVacationPay: (stayId) => {
        setPayStayId(stayId);
        setPayOpen(true);
      },
      requestVacationStay: async (input) => {
        setData(await studentApi().requestVacationStay(input));
        notify("Vacation stay requested. The hall office will reply here.");
      },
      cancelVacationStay: async (stayId) => {
        setData(await studentApi().cancelVacationStay(stayId));
        notify("Vacation stay cancelled");
      },
      startVacationPayment: async (stayId, input) => {
        const payment = await studentApi().startVacationPayment(stayId, input);
        update((d) => ({ ...d, payments: [payment, ...d.payments] }));
        return payment;
      },
      openReport: () => setReportOpen(true),
      notify,
      downloadReceipt: (payment) => {
        if (!data) return;
        downloadTextFile(receiptFilename(payment), receiptText(payment, data.student, data.room));
        notify(`Receipt ${payment.id} downloaded`);
      },
    };
  }, [status, data, loadError, reload, clearSession, update, replaceRequest, setStudent, notify]);

  return (
    <DashboardContext.Provider value={value}>
      {children}
      <PayDialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        vacationStay={payStayId ? (data?.vacationStays.find((v) => v.id === payStayId) ?? null) : null}
      />
      <ReportDialog open={reportOpen} onClose={() => setReportOpen(false)} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </DashboardContext.Provider>
  );
}
