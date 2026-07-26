"use client";

import type { ReactNode } from "react";
import { useAuthBootstrap } from "@/features/auth/hooks/use-auth-bootstrap";

export function AuthProvider({ children }: { children: ReactNode }) {
  // Triggers the silent-refresh bootstrap; consumers read status via
  // useAuthStore directly so we don't need to pass anything down here.
  useAuthBootstrap();
  return <>{children}</>;
}
