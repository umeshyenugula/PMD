import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ActivityTimeline } from "@/features/activity/components/activity-timeline";

export const metadata: Metadata = { title: "Activity" };

export default function ActivityPage() {
  return (
    <div>
      <PageHeader title="Activity" description="A security audit trail of sign-ins, session changes, and profile edits." />
      <ActivityTimeline />
    </div>
  );
}
