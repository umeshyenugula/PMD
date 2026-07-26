import { create } from "zustand";
import type { AuthStatus, AuthUser } from "@/features/auth/types";

interface AuthState {
  status: AuthStatus;
  user: AuthUser | null;
  accessToken: string | null;
}

interface AuthActions {
  setSession: (session: { user: AuthUser; accessToken: string }) => void;
  setAccessToken: (accessToken: string) => void;
  setUser: (user: AuthUser) => void;
  markUnauthenticated: () => void;
  clear: () => void;
}

/**
 * Deliberately NOT using zustand/middleware's `persist` here.
 *
 * The access token is short-lived and only ever needs to survive the
 * current tab's JS memory; the refresh token that actually needs to
 * survive a reload lives in an httpOnly cookie set by our Next.js route
 * handlers (see app/api/auth/*), never in a place client-side JS —
 * or an XSS payload — could read it.
 */
export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  status: "idle",
  user: null,
  accessToken: null,

  setSession: ({ user, accessToken }) =>
    set({ user, accessToken, status: "authenticated" }),

  setAccessToken: (accessToken) => set({ accessToken, status: "authenticated" }),

  setUser: (user) => set({ user }),

  markUnauthenticated: () =>
    set({ user: null, accessToken: null, status: "unauthenticated" }),

  clear: () => set({ user: null, accessToken: null, status: "unauthenticated" }),
}));

/** Non-hook accessor for use outside React (e.g. the axios interceptor). */
export const authStore = {
  getState: useAuthStore.getState,
  setState: useAuthStore.setState,
};
