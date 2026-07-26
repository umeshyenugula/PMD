export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
  sessions: {
    all: () => ["sessions"] as const,
  },
  activity: {
    list: (page: number) => ["activity", page] as const,
  },
  emailTemplates: {
    all: () => ["email-templates"] as const,
    list: (page: number) => ["email-templates", "list", page] as const,
    detail: (id: string) => ["email-templates", id] as const,
  },
};
