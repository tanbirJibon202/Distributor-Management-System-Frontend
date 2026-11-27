import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Profile & settings" };

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Profile & settings" description="How you appear to the rest of the team." />
      <ProfileView />
    </div>
  );
}
