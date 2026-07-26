"use client";

import { Laptop2, ShieldOff } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { useSessions } from "@/features/sessions/hooks/use-sessions";
import { useRevokeSession } from "@/features/sessions/hooks/use-revoke-session";
import { formatRelative } from "@/lib/format";

export function SessionList() {
  const { data: sessions, isLoading, isError } = useSessions();
  const revokeMutation = useRevokeSession();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={ShieldOff}
        title="Couldn't load sessions"
        description="Something went wrong reaching the server. Try refreshing the page."
      />
    );
  }

  if (!sessions || sessions.length === 0) {
    return <EmptyState icon={Laptop2} title="No active sessions" description="You're not signed in anywhere else." />;
  }

  return (
    <div className="space-y-3">
      {sessions.map((session) => (
        <Card key={session.id}>
          <CardContent className="flex items-center justify-between gap-4 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <Laptop2 className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {session.user_agent || "Unknown device"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {session.ip_address ?? "Unknown IP"} · active {formatRelative(session.last_active_at)}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {session.is_revoked && <Badge variant="secondary">Revoked</Badge>}
              {!session.is_revoked && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => revokeMutation.mutate(session.id)}
                  disabled={revokeMutation.isPending}
                >
                  Revoke
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
