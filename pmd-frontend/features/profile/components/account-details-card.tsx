"use client";

import { BadgeCheck, Ban, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { usePreferencesStore } from "@/features/preferences/store/preferences.store";
import { formatDate } from "@/lib/format";

export function AccountDetailsCard() {
  const { data: user, isLoading } = useCurrentUser();
  const language = usePreferencesStore((state) => state.language);
  const timezone = usePreferencesStore((state) => state.timezone);

  if (isLoading || !user) {
    return <Skeleton className="h-40 w-full" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Account details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-5 pt-0">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Email</span>
          <span className="font-medium text-foreground">{user.email}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Role</span>
          <Badge variant="outline" className="capitalize">
            {user.role}
          </Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Email verification</span>
          {user.is_email_verified ? (
            <Badge variant="success" className="gap-1">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <Ban className="h-3.5 w-3.5" /> Unverified
            </Badge>
          )}
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Google account</span>
          {user.google_connected ? (
            <Badge variant="success" className="gap-1">
              <Shield className="h-3.5 w-3.5" /> Connected
            </Badge>
          ) : (
            <Badge variant="secondary">Not connected</Badge>
          )}
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Member since</span>
          <span className="font-medium text-foreground">
            {formatDate(user.created_at, { locale: language, timeZone: timezone })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
