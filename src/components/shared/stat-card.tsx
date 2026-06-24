"use client";

import { motion } from "framer-motion";
import {
  Beef,
  Dumbbell,
  Flame,
  Moon,
  Scale,
  TrendingDown,
  Trophy,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STAT_ICONS = {
  scale: Scale,
  "trending-down": TrendingDown,
  flame: Flame,
  trophy: Trophy,
  utensils: Utensils,
  beef: Beef,
  dumbbell: Dumbbell,
  moon: Moon,
} satisfies Record<string, LucideIcon>;

export type StatIconName = keyof typeof STAT_ICONS;

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: StatIconName;
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  className,
}: StatCardProps) {
  const Icon = STAT_ICONS[icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("glass rounded-xl p-5", className)}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subtitle && (
            <p
              className={cn(
                "text-xs mt-1",
                trend === "up" && "text-primary",
                trend === "down" && "text-destructive",
                trend === "neutral" && "text-muted-foreground"
              )}
            >
              {subtitle}
            </p>
          )}
        </div>
        <div className="p-2 rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
    </motion.div>
  );
}
