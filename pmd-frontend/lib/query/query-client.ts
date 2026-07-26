import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          // Don't burn retries on auth/permission errors — the axios
          // interceptor already tried a refresh once.
          if (isAxiosError(error) && error.response?.status !== undefined) {
            if ([401, 403, 404].includes(error.response.status)) return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}
