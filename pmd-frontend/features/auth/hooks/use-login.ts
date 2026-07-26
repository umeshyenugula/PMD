import { useMutation, useQueryClient } from "@tanstack/react-query";
import { exchangeGoogleCode } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { queryKeys } from "@/lib/query/keys";

export function useLoginWithGoogle() {
  const setSession = useAuthStore((state) => state.setSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: exchangeGoogleCode,
    onSuccess: (result) => {
      setSession({ user: result.user, accessToken: result.access });
      queryClient.setQueryData(queryKeys.auth.me(), result.user);
    },
  });
}
