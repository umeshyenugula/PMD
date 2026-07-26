"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { History, LogIn, ShieldOff, UserCog, Activity as ActivityIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { useActivity } from "@/features/activity/hooks/use-activity";
import { usePreferencesStore } from "@/features/preferences/store/preferences.store";
import { formatDateTime, formatRelative } from "@/lib/format";
import type { AuditLogEntry } from "@/features/activity/types";

const ACTION_META: Record<string, { label: string; icon: LucideIcon }> = {
  "login.google": { label: "Signed in with Google", icon: LogIn },
  "session.revoke": { label: "Revoked a device session", icon: ShieldOff },
  "session.revoke_all": { label: "Signed out of every device", icon: ShieldOff },
  "profile.update": { label: "Updated profile details", icon: UserCog },
};

function describe(entry: AuditLogEntry) {
  return ACTION_META[entry.action] ?? { label: entry.action, icon: ActivityIcon };
}

interface ActivityTimelineProps {
  /** Compact mode for the dashboard overview: no pagination, first page only, small max item count. */
  limit?: number;
}

export function ActivityTimeline({ limit }: ActivityTimelineProps) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useActivity(page);
  const language = usePreferencesStore((state) => state.language);
  const timezone = usePreferencesStore((state) => state.timezone);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: limit ?? 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={History}
        title="Couldn't load activity"
        description="Something went wrong reaching the server. Try refreshing the page."
      />
    );
  }

  const results = data?.results ?? [];
  const items = limit ? results.slice(0, limit) : results;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No activity yet"
        description="Security-relevant events like sign-ins and session changes will show up here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((entry) => {
        const { label, icon: Icon } = describe(entry);
        return (
          <Card key={entry.id}>
            <CardContent className="flex items-center gap-3 p-4">
              <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">
                  {entry.ip_address ?? "Unknown IP"} ·{" "}
                  {formatDateTime(entry.created_at, { locale: language, timeZone: timezone })}
                </p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">{formatRelative(entry.created_at)}</span>
            </CardContent>
          </Card>
        );
      })}

      {!limit && data && (data.next || data.previous) && (
        <div className="flex items-center justify-between pt-2">
          <Button variant="outline" size="sm" disabled={!data.previous} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={!data.next} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
