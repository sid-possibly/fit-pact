import { AppShell } from "@/components/layout/app-shell";
import { StatCard } from "@/components/shared/stat-card";
import { WeightChart } from "@/components/charts/weight-chart";
import { ChallengeCard } from "@/components/challenges/challenge-card";
import {
  getCurrentUser,
  getCheckins,
  getPartnerProfile,
  getChallengeProgress,
  initializeChallengesForUser,
} from "@/lib/db/queries";
import {
  calculateStreak,
  calculateWeeklyScore,
  calculateAverages,
  calculateWorkoutRate,
  calculateWeightChange,
} from "@/lib/scoring";
import { getTodayInTimezone } from "@/lib/timezone";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await initializeChallengesForUser(user.id);

  const [checkins, partner, challenges] = await Promise.all([
    getCheckins(user.id),
    getPartnerProfile(user.id),
    getChallengeProgress(user.id),
  ]);

  const weekCheckins = checkins.filter((c) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(c.date) >= weekAgo;
  });

  const averages = calculateAverages(weekCheckins);
  const streak = calculateStreak(checkins);
  const weeklyScore = calculateWeeklyScore(weekCheckins, user);
  const workoutRate = calculateWorkoutRate(weekCheckins);
  const weightChange = calculateWeightChange(
    checkins,
    user.starting_weight
  );
  const currentWeight = checkins[0]?.weight ?? user.starting_weight;
  const today = getTodayInTimezone(user.timezone);
  const todayCheckin = checkins.find((c) => c.date === today);
  const partnerTodayCheckin = partner
    ? (await getCheckins(partner.id, 1)).find((c) => c.date === today)
    : null;

  const weightData = [...checkins]
    .reverse()
    .slice(-30)
    .map((c) => ({ date: c.date, weight: Number(c.weight) }));

  const activeChallenges = challenges.filter((c) => c.status === "active");

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              Hey, {user.name.split(" ")[0]}
            </h1>
            <p className="text-muted-foreground">
              {todayCheckin
                ? "You've checked in today. Keep it up!"
                : "Don't forget today's check-in!"}
            </p>
          </div>
          {!todayCheckin && (
            <Link href="/check-in">
              <Button>Check In Now</Button>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Current Weight"
            value={currentWeight ? `${currentWeight} kg` : "—"}
            icon="scale"
          />
          <StatCard
            title="Weight Change"
            value={
              weightChange !== null
                ? `${weightChange > 0 ? "+" : ""}${weightChange} kg`
                : "—"
            }
            subtitle="Since start"
            trend={
              weightChange !== null
                ? weightChange < 0
                  ? "up"
                  : weightChange > 0
                    ? "down"
                    : "neutral"
                : undefined
            }
            icon="trending-down"
          />
          <StatCard
            title="Current Streak"
            value={`${streak} days`}
            icon="flame"
          />
          <StatCard
            title="Weekly Score"
            value={weeklyScore}
            subtitle="out of 700"
            icon="trophy"
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            title="Calories Avg"
            value={averages.calories}
            subtitle="7-day average"
            icon="utensils"
          />
          <StatCard
            title="Protein Avg"
            value={`${averages.protein}g`}
            subtitle="7-day average"
            icon="beef"
          />
          <StatCard
            title="Workout Rate"
            value={`${workoutRate}%`}
            subtitle="7-day completion"
            icon="dumbbell"
            className="col-span-2 lg:col-span-1"
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {weightData.length > 0 && <WeightChart data={weightData} />}

          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Friend Status</CardTitle>
            </CardHeader>
            <CardContent>
              {partner ? (
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary/20 text-primary">
                      {getInitials(partner.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{partner.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {partnerTodayCheckin
                        ? `Checked in today — ${partnerTodayCheckin.weight} kg`
                        : "Hasn't checked in today yet"}
                    </p>
                  </div>
                  <div
                    className={`ml-auto h-3 w-3 rounded-full ${
                      partnerTodayCheckin ? "bg-primary" : "bg-muted-foreground"
                    }`}
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Waiting for your accountability partner to join...
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {activeChallenges.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Active Challenges</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {activeChallenges.slice(0, 2).map((c) => (
                <ChallengeCard key={c.id} progress={c} />
              ))}
            </div>
          </div>
        )}

        {checkins.length > 0 && (
          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Recent Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {checkins.slice(0, 5).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span>{new Date(c.date).toLocaleDateString()}</span>
                    <span>{c.weight} kg</span>
                    <span>
                      {c.workout_completed ? c.workout_type : "Rest day"}
                    </span>
                    <span className="text-muted-foreground">{c.mood}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
