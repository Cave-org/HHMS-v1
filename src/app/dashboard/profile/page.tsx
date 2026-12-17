import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import ProfileSettings from "@/components/dashboard/profile/ProfileSettings";

export const metadata: Metadata = { title: "Profile | Harmony" };

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Profile and settings" description="Your details, documents, notifications and password." />
      <ProfileSettings />
    </div>
  );
}
