import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { AccountDetailsCard } from "@/features/profile/components/account-details-card";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <div>
      <PageHeader title="Profile" description="Update your name and photo, and review your account status." />
      <div className="grid gap-4 lg:grid-cols-2">
        <ProfileForm />
        <AccountDetailsCard />
      </div>
    </div>
  );
}
