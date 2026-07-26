"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Laptop2, SlidersHorizontal, ShieldCheck, BadgeCheck, Ban, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { useSessions } from "@/features/sessions/hooks/use-sessions";
import { ActivityTimeline } from "@/features/activity/components/activity-timeline";

const cards = [
  {
    title: "Device sessions",
    description: "Review and revoke where you're signed in.",
    href: "/settings/sessions",
    icon: Laptop2,
  },
  {
    title: "Preferences",
    description: "Personalize how the dashboard looks and behaves.",
    href: "/settings/preferences",
    icon: SlidersHorizontal,
  },
  {
    title: "Account security",
    description: "Google OAuth, JWT rotation, and encrypted tokens — all handled server-side.",
    href: "/settings/sessions",
    icon: ShieldCheck,
  },
];

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data: profile, isLoading: profileLoading } = useCurrentUser();
  const { data: sessions, isLoading: sessionsLoading } = useSessions();

  const activeSessionCount = sessions?.filter((s) => !s.is_revoked).length ?? null;

  return (
    <div>
      <PageHeader
        title={user ? `Welcome, ${user.full_name.split(" ")[0] || user.email}` : "Welcome"}
        description="Here's a snapshot of your account and recent activity."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="font-mono-label text-[10px] uppercase text-muted-foreground">Active sessions</p>
            {sessionsLoading ? (
              <Skeleton className="mt-2 h-7 w-10" />
            ) : (
              <p className="mt-1 font-display text-2xl font-bold text-foreground">{activeSessionCount ?? "—"}</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="font-mono-label text-[10px] uppercase text-muted-foreground">Email verification</p>
            {profileLoading || !profile ? (
              <Skeleton className="mt-2 h-6 w-20" />
            ) : profile.is_email_verified ? (
              <Badge variant="success" className="mt-2 gap-1">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </Badge>
            ) : (
              <Badge variant="secondary" className="mt-2 gap-1">
                <Ban className="h-3.5 w-3.5" /> Unverified
              </Badge>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="font-mono-label text-[10px] uppercase text-muted-foreground">Google account</p>
            {profileLoading || !profile ? (
              <Skeleton className="mt-2 h-6 w-24" />
            ) : profile.google_connected ? (
              <Badge variant="success" className="mt-2">
                Connected
              </Badge>
            ) : (
              <Badge variant="secondary" className="mt-2">
                Not connected
              </Badge>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="font-mono-label text-[10px] uppercase text-muted-foreground">Account role</p>
            {profileLoading || !profile ? (
              <Skeleton className="mt-2 h-6 w-16" />
            ) : (
              <Badge variant="outline" className="mt-2 capitalize">
                {profile.role}
              </Badge>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.a
              key={card.title}
              href={card.href}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
              className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
            >
              <Card className="h-full transition-colors hover:border-accent/40">
                <CardHeader>
                  <Icon className="mb-1 h-5 w-5 text-accent" aria-hidden="true" />
                  <CardTitle>{card.title}</CardTitle>
                  <CardDescription>{card.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.a>
          );
        })}
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-foreground">Recent activity</h2>
          <Link href="/activity" className="flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <ActivityTimeline limit={3} />
      </div>
    </div>
  );
}
