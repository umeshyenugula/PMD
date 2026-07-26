"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLoginWithGoogle } from "@/features/auth/hooks/use-login";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

type Status = "exchanging" | "error";

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<CallbackLoading />}>
      <AuthCallbackContent />
    </Suspense>
  );
}

function AuthCallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const loginMutation = useLoginWithGoogle();
  const [status, setStatus] = useState<Status>("exchanging");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const code = params.get("code");
    const oauthError = params.get("error");

    if (oauthError) {
      setStatus("error");
      setMessage("Google sign-in was cancelled.");
      return;
    }
    if (!code) {
      setStatus("error");
      setMessage("Missing authorization code.");
      return;
    }

    loginMutation.mutate(code, {
      onSuccess: () => router.replace("/dashboard"),
      onError: () => {
        setStatus("error");
        setMessage("We couldn't complete sign-in. Please try again.");
      },
    });
    // Only ever run once per mount — the code is single-use.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6">
      {status === "exchanging" ? (
        <LoadingSpinner label="Verifying with Google…" />
      ) : (
        <div className="flex max-w-[360px] flex-col items-center gap-4 text-center">
          <h1 className="font-display text-[20px] font-[700] text-[var(--ink)]">Sign-in didn't go through</h1>
          <p className="text-[14px] text-[var(--muted)]">{message}</p>
          <a
            href="/login"
            className="rounded-xl bg-[var(--ink)] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[var(--ink-hover)]"
          >
            Back to sign in
          </a>
        </div>
      )}
    </main>
  );
}

function CallbackLoading() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6">
      <LoadingSpinner label="Verifying with Google…" />
    </main>
  );
}
