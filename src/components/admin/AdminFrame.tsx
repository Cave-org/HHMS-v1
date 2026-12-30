"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { btn } from "@/components/dashboard/ui";
import AdminGate from "./AdminGate";
import AdminMobileNav from "./AdminMobileNav";
import AdminSidebar from "./AdminSidebar";
import { useAdmin } from "./AdminStore";
import AdminTopbar from "./AdminTopbar";

/**
 * The office chrome: sidebar, top bar, phone tab bar. Someone who isn't staff
 * gets a plain page instead, so they never see the office menu or names.
 */
export default function AdminFrame({ children }: { children: ReactNode }) {
  const { status, loadErrorCode } = useAdmin();

  if (status === "error" && loadErrorCode === "forbidden") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-16 font-geist text-neutral-950 antialiased">
        <div role="alert" className="w-full max-w-lg">
          <EmptyState
            heading="h1"
            icon={Lock}
            title="This area is for hall office staff"
            text="You're signed in with a student account. Your own dashboard has your room, fees and requests."
            action={
              <>
                <Link href="/dashboard" className={btn.primary}>
                  Go to my dashboard
                </Link>
                <Link href="/login?next=/admin" className={btn.secondary}>
                  Log in as staff
                </Link>
              </>
            }
          />
        </div>
      </main>
    );
  }

  return (
    <div className="admin-shell min-h-screen bg-canvas font-geist text-neutral-950 antialiased">
      <AdminSidebar />
      <div className="lg:pl-64">
        <AdminTopbar />
        <main className="mx-auto max-w-6xl px-5 pb-32 pt-8 sm:px-10 sm:pt-10 lg:pb-20">
          <AdminGate>{children}</AdminGate>
        </main>
      </div>
      <AdminMobileNav />
    </div>
  );
}
