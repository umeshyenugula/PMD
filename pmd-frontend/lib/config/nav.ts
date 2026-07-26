import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Laptop2, SlidersHorizontal, History, User, Mail } from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const primaryNav: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Activity", href: "/activity", icon: History },
  { label: "Email Builder", href: "/email-builder", icon: Mail },
];

export const settingsNav: NavItem[] = [
  { label: "Profile", href: "/settings/profile", icon: User },
  { label: "Sessions", href: "/settings/sessions", icon: Laptop2 },
  { label: "Preferences", href: "/settings/preferences", icon: SlidersHorizontal },
];
