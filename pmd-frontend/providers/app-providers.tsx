"use client";

import { useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";
import { createQueryClient } from "@/lib/query/query-client";
import { AuthProvider } from "@/features/auth/components/auth-provider";
import { ThemeSync } from "@/features/preferences/components/theme-sync";

export function AppProviders({ children }: { children: ReactNode }) {
  // Created once per browser tab via useState so it survives re-renders
  // but isn't shared across requests on the server.
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeSync />
        {children}
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </QueryClientProvider>
  );
}
