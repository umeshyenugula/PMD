/** Mirrors apps/accounts/serializers.py::UserSerializer */
export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  role: "admin" | "member";
  is_email_verified: boolean;
  google_connected: boolean;
  created_at: string;
}

/** Mirrors apps/accounts/serializers.py::UserUpdateSerializer */
export interface UpdateProfileInput {
  full_name?: string;
  avatar_url?: string;
}

/** Response of POST /api/auth/google (our BFF route, not Django directly). */
export interface GoogleExchangeResult {
  access: string;
  user: AuthUser;
}

/** Response of POST /api/auth/refresh (our BFF route). */
export interface RefreshResult {
  access: string;
}

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";
