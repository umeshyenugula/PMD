import { Type, Heading2, Image, MousePointerClick, Minus, MoveVertical, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Type,
  Heading2,
  Image,
  MousePointerClick,
  Minus,
  MoveVertical,
};

export function resolveIcon(name: string): LucideIcon {
  return ICONS[name] ?? Type;
}
