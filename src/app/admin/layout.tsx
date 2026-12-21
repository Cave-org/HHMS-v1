import type { Metadata } from "next";
import SessionExpiryRedirect from "@/components/nav/SessionExpiryRedirect";
import AdminGate from "@/components/admin/AdminGate";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { AdminProvider } from "@/components/admin/AdminStore";
import AdminTopbar from "@/components/admin/AdminTopbar";

export const metadata: Metadata = {
  title: "Hall office | Harmony",
  robots: { index: false, follow: false },
};

// TODO(backend): protect /admin on the server. The `proxy.ts` that guards
// /dashboard must also check the session belongs to hall STAFF here and send
// anyone else to /login?next=/admin. Every AdminApi endpoint must check the
// staff role too: hiding these pages in the browser is not access control.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminProvider>
      <SessionExpiryRedirect />
      <div className="min-h-screen bg-neutral-50 font-geist text-neutral-950 antialiased">
        <AdminSidebar />
        <div className="lg:pl-64">
          <AdminTopbar />
          <main className="mx-auto max-w-6xl px-5 pb-32 pt-8 sm:px-10 sm:pt-10 lg:pb-20">
            <AdminGate>{children}</AdminGate>
          </main>
        </div>
        <AdminMobileNav />
      </div>
    </AdminProvider>
  );
}
