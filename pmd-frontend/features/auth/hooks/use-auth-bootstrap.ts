import { useEffect, useRef } from "react";
import { refreshSession, fetchCurrentUser } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/auth.store";

/**
 * Runs once on mount. The access token lives only in memory, so it's gone
 * after any full page reload — this silently exchanges the httpOnly
 * refresh cookie (if present) for a new access token and hydrates the
 * user profile before the rest of the app decides whether to show
 * protected content or redirect to /login.
 */
export function useAuthBootstrap() {
  const setSession = useAuthStore((state) => state.setSession);
  const markUnauthenticated = useAuthStore((state) => state.markUnauthenticated);
  const status = useAuthStore((state) => state.status);
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    let cancelled = false;

    async function bootstrap() {
      useAuthStore.setState({ status: "loading" });
      try {
        const { access } = await refreshSession();
        // Set the token first so fetchCurrentUser's request interceptor
        // (which reads from the store) picks it up.
        useAuthStore.getState().setAccessToken(access);
        const profile = await fetchCurrentUser();
        if (!cancelled) setSession({ user: profile, accessToken: access });
      } catch {
        if (!cancelled) markUnauthenticated();
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [setSession, markUnauthenticated]);

  return status;
}
