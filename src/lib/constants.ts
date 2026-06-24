export const ALLOWED_EMAILS = [
  "sidharthrk47@gmail.com",
  "tanmayjayanthi2005@gmail.com",
] as const;

export const REACTIONS = ["🔥", "💪", "👏", "😭", "💀"] as const;

export const MOODS = [
  "Excellent",
  "Good",
  "Neutral",
  "Bad",
  "Terrible",
] as const;

export const ANALYTICS_PERIODS = [
  { label: "7 Days", value: 7 },
  { label: "30 Days", value: 30 },
  { label: "90 Days", value: 90 },
  { label: "All Time", value: 0 },
] as const;

export const DEFAULT_CHALLENGES = [
  {
    title: "60-Day Transformation",
    description: "Complete daily check-ins for 60 consecutive days",
    target_value: 60,
    challenge_type: "checkin_streak",
  },
  {
    title: "100 km Walk Challenge",
    description: "Walk a total of 100 km through cardio sessions",
    target_value: 100,
    challenge_type: "cardio_km",
  },
  {
    title: "30 Consecutive Workout Days",
    description: "Complete workouts for 30 days in a row",
    target_value: 30,
    challenge_type: "workout_streak",
  },
  {
    title: "No Junk Food Challenge",
    description: "Stay within calorie goals for 14 days",
    target_value: 14,
    challenge_type: "calorie_goal",
  },
] as const;

export const SCORE_WEIGHTS = {
  workout: 20,
  cardio: 10,
  protein: 20,
  calories: 20,
  water: 10,
  sleep: 10,
  checkin: 10,
  mood: 10,
} as const;

export const MAX_DAILY_SCORE = 100;

export const EDIT_WINDOW_HOURS = 24;
