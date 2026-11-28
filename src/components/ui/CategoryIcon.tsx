"use client";

import {
  Wallet,
  Lock,
  TrendingUp,
  Scale,
  DoorOpen,
  Wrench,
  Gavel,
  Receipt,
  FileQuestion,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import type { RedFlagCategory } from "@/lib/types";

const MAP: Record<string, LucideIcon> = {
  Wallet,
  Lock,
  TrendingUp,
  Scale,
  DoorOpen,
  Wrench,
  Gavel,
  Receipt,
  FileQuestion,
};

export default function CategoryIcon({
  category,
  size = 16,
  className = "",
}: {
  category: RedFlagCategory;
  size?: number;
  className?: string;
}) {
  const meta = CATEGORIES[category];
  const Icon = MAP[meta.icon] ?? FileQuestion;
  return (
    <Icon
      size={size}
      className={className}
      style={{ color: meta.accent }}
      strokeWidth={1.8}
      aria-hidden
    />
  );
}
