import { useQuery } from "@tanstack/react-query";
import { fetchCurrentUser } from "@/features/auth/api/auth.api";
import { queryKeys } from "@/lib/query/keys";
import { useAuthStore } from "@/features/auth/store/auth.store";

export function useCurrentUser() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: fetchCurrentUser,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
  });
}
