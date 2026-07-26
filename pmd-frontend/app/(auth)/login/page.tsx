import type { Metadata } from "next";
import { buildGoogleAuthUrl } from "@/features/auth/utils/google-oauth";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-white">
      <div className="h-[3px] w-full bg-[var(--accent)]" />

      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-6">
        <div className="mb-10">
          <span className="font-mono-label text-[11px] uppercase text-[var(--muted)]">
            Personal Management Dashboard
          </span>
          <h1 className="font-display mt-3 text-[34px] font-[700] leading-[1.05] text-[var(--ink)]">
            One dashboard for
            <br />
            everything you manage.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
            Sign in with the Google account you already use. We never see or
            store your password.
          </p>
        </div>

        <a
          href={buildGoogleAuthUrl()}
          className="group flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--ink)] px-5 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-[var(--ink-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
        >
          <GoogleMark />
          Continue with Google
        </a>

        <div className="mt-6 flex items-center gap-2 font-mono-label text-[10px] uppercase text-[var(--muted)]">
          <LockIcon />
          <span>Tokens encrypted at rest · OAuth 2.0 · Revoke access anytime</span>
        </div>
      </div>

      <footer className="mx-auto w-full max-w-[420px] px-6 pb-8">
        <p className="text-[12px] text-[var(--muted)]">
          By continuing you agree to keep your account secure — see{" "}
          <a className="underline underline-offset-2" href="#">
            how we handle your data
          </a>
          .
        </p>
      </footer>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#fff" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62Z" />
      <path
        fill="#fff"
        opacity=".85"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.83.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.95v2.33A9 9 0 0 0 9 18Z"
      />
      <path fill="#fff" opacity=".65" d="M3.95 10.7A5.4 5.4 0 0 1 3.66 9c0-.59.1-1.17.29-1.7V4.97H.95A9 9 0 0 0 0 9c0 1.45.35 2.83.95 4.03l3-2.33Z" />
      <path
        fill="#fff"
        opacity=".5"
        d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .95 4.97l3 2.33C4.66 5.17 6.65 3.58 9 3.58Z"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="2" y="5.5" width="8" height="5.5" rx="1" stroke="currentColor" />
      <path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5" stroke="currentColor" />
    </svg>
  );
}
