import { useQuery } from "@tanstack/react-query";
import { fetchActivity } from "@/features/activity/api/activity.api";
import { queryKeys } from "@/lib/query/keys";

export function useActivity(page: number) {
  return useQuery({
    queryKey: queryKeys.activity.list(page),
    queryFn: () => fetchActivity(page),
    placeholderData: (previous) => previous,
  });
}
