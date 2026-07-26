import { useQuery } from "@tanstack/react-query";
import { fetchSessions } from "@/features/sessions/api/sessions.api";
import { queryKeys } from "@/lib/query/keys";

export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions.all(),
    queryFn: fetchSessions,
  });
}
