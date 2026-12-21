import type { Metadata } from "next";
import SessionExpiryRedirect from "@/components/nav/SessionExpiryRedirect";
import DashboardGate from "@/components/dashboard/DashboardGate";
import { DashboardProvider } from "@/components/dashboard/DashboardStore";
import DevScenarioSwitcher from "@/components/dashboard/DevScenarioSwitcher";
import MobileNav from "@/components/dashboard/MobileNav";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";

export const metadata: Metadata = {
  title: "Dashboard | Harmony",
  // Private, per-student pages: keep them out of search engines.
  robots: { index: false, follow: false },
};

// TODO(backend): protect /dashboard on the server. Add a `proxy.ts` that checks
// the session cookie and redirects to `/login?next=…` when it's missing, and
// have the API reject every request without a valid session. Hiding pages in
// the browser is not access control.
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <DashboardProvider>
      <SessionExpiryRedirect />
      <div className="min-h-screen bg-neutral-50 font-geist text-neutral-950 antialiased">
        <Sidebar />
        <div className="lg:pl-64">
          <Topbar />
          <main className="mx-auto max-w-6xl px-5 pb-32 pt-8 sm:px-10 sm:pt-10 lg:pb-20">
            <DashboardGate>{children}</DashboardGate>
          </main>
        </div>
        <MobileNav />
        <DevScenarioSwitcher />
      </div>
    </DashboardProvider>
  );
}
