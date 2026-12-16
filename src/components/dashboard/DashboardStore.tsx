"use client";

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
import { CheckCircle2, X } from "lucide-react";
import {
  billing,
  initialNotices,
  initialPayments,
  initialRequests,
  room,
  student,
  cedis,
  type MaintenanceRequest,
  type Notice,
  type Payment,
} from "./data";
import PayDialog from "./PayDialog";
import ReportDialog from "./ReportDialog";

type Toast = { id: number; message: string };

type Store = {
  /** False while the student's data is loading. Panels show skeletons until then. */
  ready: boolean;
  payments: Payment[];
  paid: number;
  balance: number;
  requests: MaintenanceRequest[];
  notices: Notice[];
  unreadCount: number;
  addPayment: (p: Payment) => void;
  addRequest: (r: MaintenanceRequest) => void;
  markNoticeRead: (id: string) => void;
  markAllNoticesRead: () => void;
  openPay: () => void;
  openReport: () => void;
  notify: (message: string) => void;
  downloadReceipt: (p: Payment) => void;
};

const DashboardContext = createContext<Store | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
  return ctx;
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [paid, setPaid] = useState(billing.paid);
  const [requests, setRequests] = useState<MaintenanceRequest[]>(initialRequests);
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [payOpen, setPayOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [ready, setReady] = useState(false);

  // TODO: replace with the real API call. The short delay stands in for the network.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 900);
    return () => clearTimeout(t);
  }, []);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const downloadReceipt = useCallback(
    (p: Payment) => {
      const lines = [
        "HARMONY HOSTEL",
        "Payment receipt",
        "",
        `Receipt number:  ${p.id}`,
        `Date:            ${p.date}`,
        `Student:         ${student.fullName} (${student.studentId})`,
        `Room:            ${room.id}, Block ${room.block}`,
        `Paid with:       ${p.method}`,
        `Amount:          ${cedis(p.amount)}`,
        `Status:          ${p.status}`,
        "",
        "Thank you. Keep this receipt for your records.",
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Harmony-receipt-${p.id}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      notify(`Receipt ${p.id} downloaded`);
    },
    [notify],
  );

  const value = useMemo<Store>(
    () => ({
      ready,
      payments,
      paid,
      balance: Math.max(0, billing.total - paid),
      requests,
      notices,
      unreadCount: notices.filter((n) => n.unread).length,
      addPayment: (p) => {
        setPayments((list) => [p, ...list]);
        setPaid((v) => v + p.amount);
      },
      addRequest: (r) => setRequests((list) => [r, ...list]),
      markNoticeRead: (id) =>
        setNotices((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n))),
      markAllNoticesRead: () => setNotices((list) => list.map((n) => ({ ...n, unread: false }))),
      openPay: () => setPayOpen(true),
      openReport: () => setReportOpen(true),
      notify,
      downloadReceipt,
    }),
    [ready, payments, paid, requests, notices, notify, downloadReceipt],
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
      <PayDialog open={payOpen} onClose={() => setPayOpen(false)} />
      <ReportDialog open={reportOpen} onClose={() => setReportOpen(false)} />

      {/* Toast */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-6 lg:justify-end lg:px-6"
      >
        {toast && (
          <div
            key={toast.id}
            role="status"
            className="animate-rise pointer-events-auto flex items-center gap-3 rounded-2xl bg-white py-3 pl-4 pr-2 font-geist text-sm font-medium text-neutral-950 shadow-[0_0_0_1px_rgb(23_23_23/0.06),0_12px_32px_-12px_rgb(0_0_0/0.2)]"
          >
            <CheckCircle2 size={16} className="text-ok" aria-hidden="true" />
            {toast.message}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </DashboardContext.Provider>
  );
}
