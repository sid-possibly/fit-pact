import { SCORE_WEIGHTS } from "./constants";
import type { DailyCheckin, Profile } from "@/types/database";

interface ScoreGoals {
  dailyCalorieGoal?: number | null;
  dailyProteinGoal?: number | null;
  waterGoal?: number | null;
  sleepGoal?: number | null;
}

export function calculateDailyScore(
  checkin: DailyCheckin,
  goals: ScoreGoals
): number {
  let score = SCORE_WEIGHTS.checkin;

  if (checkin.workout_completed) score += SCORE_WEIGHTS.workout;
  if (checkin.cardio_completed) score += SCORE_WEIGHTS.cardio;

  if (
    goals.dailyProteinGoal &&
    checkin.protein >= goals.dailyProteinGoal
  ) {
    score += SCORE_WEIGHTS.protein;
  }

  if (goals.dailyCalorieGoal) {
    const lower = goals.dailyCalorieGoal * 0.9;
    const upper = goals.dailyCalorieGoal * 1.1;
    if (checkin.calories >= lower && checkin.calories <= upper) {
      score += SCORE_WEIGHTS.calories;
    }
  }

  if (goals.waterGoal && checkin.water >= goals.waterGoal) {
    score += SCORE_WEIGHTS.water;
  }

  if (goals.sleepGoal && checkin.sleep >= goals.sleepGoal) {
    score += SCORE_WEIGHTS.sleep;
  }

  if (checkin.mood === "Excellent" || checkin.mood === "Good") {
    score += SCORE_WEIGHTS.mood;
  }

  return score;
}

export function calculateWeeklyScore(
  checkins: DailyCheckin[],
  profile: Profile
): number {
  return checkins.reduce(
    (total, checkin) =>
      total +
      calculateDailyScore(checkin, {
        dailyCalorieGoal: profile.daily_calorie_goal,
        dailyProteinGoal: profile.daily_protein_goal,
        waterGoal: profile.water_goal,
        sleepGoal: profile.sleep_goal,
      }),
    0
  );
}

export function calculateStreak(checkins: { date: string }[]): number {
  if (checkins.length === 0) return 0;

  const sortedDates = [...checkins]
    .map((c) => c.date)
    .sort((a, b) => b.localeCompare(a));

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedDates.length; i++) {
    const expected = new Date(today);
    expected.setDate(expected.getDate() - i);
    const expectedStr = expected.toISOString().split("T")[0];

    if (sortedDates[i] === expectedStr) {
      streak++;
    } else if (i === 0) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      if (sortedDates[0] === yesterdayStr) {
        streak = 1;
        continue;
      }
      break;
    } else {
      break;
    }
  }

  return streak;
}

export function calculateWorkoutRate(checkins: DailyCheckin[]): number {
  if (checkins.length === 0) return 0;
  const completed = checkins.filter((c) => c.workout_completed).length;
  return Math.round((completed / checkins.length) * 100);
}

export function calculateAverages(checkins: DailyCheckin[]) {
  if (checkins.length === 0) {
    return { calories: 0, protein: 0, sleep: 0, water: 0 };
  }

  const sum = checkins.reduce(
    (acc, c) => ({
      calories: acc.calories + c.calories,
      protein: acc.protein + c.protein,
      sleep: acc.sleep + Number(c.sleep),
      water: acc.water + Number(c.water),
    }),
    { calories: 0, protein: 0, sleep: 0, water: 0 }
  );

  const count = checkins.length;
  return {
    calories: Math.round(sum.calories / count),
    protein: Math.round(sum.protein / count),
    sleep: Math.round((sum.sleep / count) * 10) / 10,
    water: Math.round((sum.water / count) * 10) / 10,
  };
}

export function calculateWeightChange(
  checkins: DailyCheckin[],
  startingWeight: number | null
): number | null {
  if (checkins.length === 0) return null;
  const sorted = [...checkins].sort((a, b) => a.date.localeCompare(b.date));
  const latest = Number(sorted[sorted.length - 1].weight);
  const baseline =
    startingWeight ?? Number(sorted[0].weight);
  return Math.round((latest - baseline) * 10) / 10;
}
