"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StatCard } from "@/components/shared/stat-card";
import { TrendChart } from "@/components/charts/weight-chart";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import {
  calculateStreak,
  calculateAverages,
  calculateWorkoutRate,
} from "@/lib/scoring";
import { ANALYTICS_PERIODS } from "@/lib/constants";
import type { DailyCheckin, Profile } from "@/types/database";
import { subDays, format } from "date-fns";

export default function AnalyticsPage() {
  const [checkins, setCheckins] = useState<DailyCheckin[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      setProfile(prof);

      let query = supabase
        .from("daily_checkins")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: true });

      if (period > 0) {
        const since = format(subDays(new Date(), period), "yyyy-MM-dd");
        query = query.gte("date", since);
      }

      const { data } = await query;
      setCheckins((data as DailyCheckin[]) ?? []);
      setLoading(false);
    }
    load();
  }, [period]);

  const averages = calculateAverages(checkins);
  const streak = calculateStreak(checkins);
  const workoutRate = calculateWorkoutRate(checkins);
  const totalWorkouts = checkins.filter((c) => c.workout_completed).length;

  const weightData = checkins.map((c) => ({
    date: c.date,
    value: Number(c.weight),
  }));
  const caloriesData = checkins.map((c) => ({
    date: c.date,
    value: c.calories,
  }));
  const proteinData = checkins.map((c) => ({
    date: c.date,
    value: c.protein,
  }));
  const sleepData = checkins.map((c) => ({
    date: c.date,
    value: Number(c.sleep),
  }));
  const waterData = checkins.map((c) => ({
    date: c.date,
    value: Number(c.water),
  }));

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Analytics</h1>
            <p className="text-muted-foreground">
              Detailed insights into your fitness journey
            </p>
          </div>
          <div className="flex gap-2">
            {ANALYTICS_PERIODS.map((p) => (
              <Button
                key={p.value}
                variant={period === p.value ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setLoading(true);
                  setPeriod(p.value);
                }}
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Workouts"
            value={totalWorkouts}
            icon="dumbbell"
          />
          <StatCard
            title="Longest Streak"
            value={`${streak} days`}
            icon="flame"
          />
          <StatCard
            title="Avg Sleep"
            value={`${averages.sleep}h`}
            icon="moon"
          />
          <StatCard
            title="Avg Calories"
            value={averages.calories}
            icon="utensils"
          />
        </div>

        <StatCard
          title="Avg Protein"
          value={`${averages.protein}g`}
          icon="beef"
          className="max-w-xs"
        />

        {checkins.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid md:grid-cols-2 gap-6"
          >
            <TrendChart
              title="Weight Trend"
              data={weightData}
              unit=" kg"
            />
            <TrendChart
              title="Calories Trend"
              data={caloriesData}
              color="hsl(var(--chart-2))"
            />
            <TrendChart
              title="Protein Trend"
              data={proteinData}
              color="hsl(var(--chart-3))"
              unit="g"
            />
            <TrendChart
              title="Sleep Trend"
              data={sleepData}
              color="hsl(var(--chart-4))"
              unit="h"
            />
            <TrendChart
              title="Water Trend"
              data={waterData}
              color="hsl(var(--chart-5))"
              unit="L"
            />
            <StatCard
              title="Workout Consistency"
              value={`${workoutRate}%`}
              subtitle={`${totalWorkouts} of ${checkins.length} days`}
              icon="dumbbell"
            />
          </motion.div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            No data yet. Start checking in to see your analytics!
          </div>
        )}
      </div>
    </AppShell>
  );
}
