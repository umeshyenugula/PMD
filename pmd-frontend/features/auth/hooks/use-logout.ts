import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { logout } from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/features/auth/store/auth.store";

export function useLogout() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const clear = useAuthStore((state) => state.clear);
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => logout(accessToken),
    onSettled: () => {
      // Always clear locally, even if the backend call failed — the
      // browser should never feel "stuck" logged in.
      clear();
      queryClient.clear();
      router.replace("/login");
    },
  });
}
