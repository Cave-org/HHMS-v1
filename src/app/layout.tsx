import { Suspense } from "react";
import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "./globals.css";
import NavProgress from "@/components/nav/NavProgress";

export const metadata: Metadata = {
  title: "Harmony | Student hostel rooms, booked in minutes",
  description:
    "Browse real rooms, pay with Mobile Money and get repairs sorted, all from your phone. Harmony Hostel Management System.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        {/* Reads the URL, so it sits in Suspense to keep pages prerenderable. */}
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
