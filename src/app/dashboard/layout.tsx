import type { Metadata } from "next";
import "@fontsource-variable/geist";
import { DashboardProvider } from "@/components/dashboard/DashboardStore";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import MobileNav from "@/components/dashboard/MobileNav";

export const metadata: Metadata = {
  title: "Dashboard | Harmony",
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <DashboardProvider>
      <div className="min-h-screen bg-neutral-50 font-geist text-neutral-950 antialiased">
        <Sidebar />
        <div className="lg:pl-60">
          <Topbar />
          <main className="mx-auto max-w-6xl px-5 pb-28 pt-6 sm:px-8 sm:pt-8 lg:pb-16">
            {children}
          </main>
        </div>
        <MobileNav />
      </div>
    </DashboardProvider>
  );
}
