import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { revokeAllSessions, revokeSession } from "@/features/sessions/api/sessions.api";
import { extractErrorMessage } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";
import { useAuthStore } from "@/features/auth/store/auth.store";

export function useRevokeSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: revokeSession,
    onSuccess: () => {
      toast.success("Session revoked");
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all() });
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });
}

export function useRevokeAllSessions() {
  const clear = useAuthStore((state) => state.clear);
  const router = useRouter();

  return useMutation({
    mutationFn: revokeAllSessions,
    onSuccess: () => {
      toast.success("Signed out of every device");
      clear();
      router.replace("/login");
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });
}
