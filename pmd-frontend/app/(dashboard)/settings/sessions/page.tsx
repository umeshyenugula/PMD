import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { SessionList } from "@/features/sessions/components/session-list";
import { RevokeAllDialog } from "@/features/sessions/components/revoke-all-dialog";

export const metadata: Metadata = { title: "Sessions" };

export default function SessionsPage() {
  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <PageHeader
          title="Device sessions"
          description="Everywhere you're currently signed in. Revoke anything you don't recognize."
        />
        <RevokeAllDialog />
      </div>
      <SessionList />
    </div>
  );
}
