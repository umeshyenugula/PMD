import type { Metadata } from "next";
import { BuilderWorkspace } from "@/features/email-builder/components/builder-workspace";

export const metadata: Metadata = { title: "Email Builder" };

export default function EmailBuilderPage() {
  return <BuilderWorkspace />;
}
