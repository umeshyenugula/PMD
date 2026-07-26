"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { FullPageLoader } from "@/components/shared/loading-spinner";

export function AuthGuard({ children }: { children: ReactNode }) {
  const status = useAuthStore((state) => state.status);
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "idle" || status === "loading") {
    return <FullPageLoader label="Loading your dashboard…" />;
  }

  if (status === "unauthenticated") {
    // Redirect effect above will kick in; render nothing meanwhile.
    return <FullPageLoader label="Redirecting…" />;
  }

  return <>{children}</>;
}
