import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
// After adding the Luxe Uno files to /public/fonts, uncomment this line:
// import "./luxe-uno.css";

export const metadata: Metadata = {
  title: "Harmony | Student hostel rooms, booked in minutes",
  description:
    "Browse real rooms, pay with Mobile Money and get repairs sorted, all from your phone. Harmony Hostel Management System.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
