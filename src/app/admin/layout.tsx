import type { Metadata } from "next";
import SessionExpiryRedirect from "@/components/nav/SessionExpiryRedirect";
import AdminFrame from "@/components/admin/AdminFrame";
import { AdminProvider } from "@/components/admin/AdminStore";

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
      <AdminFrame>{children}</AdminFrame>
    </AdminProvider>
  );
}
