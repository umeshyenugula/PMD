import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { PreferencesForm } from "@/features/preferences/components/preferences-form";

export const metadata: Metadata = { title: "Preferences" };

export default function PreferencesPage() {
  return (
    <div>
      <PageHeader title="Preferences" description="Personalize how the dashboard looks and behaves." />
      <PreferencesForm />
    </div>
  );
}
