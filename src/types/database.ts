export type Mood = "Excellent" | "Good" | "Neutral" | "Bad" | "Terrible";
export type PhotoType = "front" | "side" | "back";
export type ChallengeStatus = "active" | "completed" | "failed";
export type Reaction = "🔥" | "💪" | "👏" | "😭" | "💀";

export interface Profile {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  starting_weight: number | null;
  goal_weight: number | null;
  daily_calorie_goal: number | null;
  daily_protein_goal: number | null;
  water_goal: number | null;
  sleep_goal: number | null;
  timezone: string;
  created_at: string;
}

export interface DailyCheckin {
  id: string;
  user_id: string;
  date: string;
  weight: number;
  calories: number;
  protein: number;
  workout_completed: boolean;
  workout_type: string | null;
  cardio_completed: boolean;
  cardio_duration: number | null;
  water: number;
  sleep: number;
  mood: Mood;
  energy: number;
  notes: string | null;
  created_at: string;
}

export interface ProgressPhoto {
  id: string;
  user_id: string;
  photo_url: string;
  photo_type: PhotoType;
  weight: number | null;
  uploaded_at: string;
}

export interface FeedReaction {
  id: string;
  feed_item_id: string;
  user_id: string;
  reaction: Reaction;
  created_at: string;
}

export interface Comment {
  id: string;
  feed_item_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profile?: Profile;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  target_value: number;
  challenge_type: string;
  created_at: string;
}

export interface ChallengeProgress {
  id: string;
  challenge_id: string;
  user_id: string;
  current_value: number;
  status: ChallengeStatus;
  updated_at: string;
  challenge?: Challenge;
}

export interface FeedItem extends DailyCheckin {
  profile: Profile;
  reactions: FeedReaction[];
  comments: Comment[];
}

export interface DashboardStats {
  currentWeight: number | null;
  weightChange: number | null;
  streak: number;
  weeklyScore: number;
  avgCalories: number;
  avgProtein: number;
  workoutRate: number;
}
