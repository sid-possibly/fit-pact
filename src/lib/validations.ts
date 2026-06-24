import { z } from "zod";
import { MOODS } from "@/lib/constants";

export const checkinSchema = z.object({
  weight: z.coerce
    .number()
    .min(30, "Weight must be at least 30 kg")
    .max(300, "Weight must be at most 300 kg"),
  calories: z.coerce
    .number()
    .min(500, "Calories must be at least 500")
    .max(10000, "Calories must be at most 10000"),
  protein: z.coerce
    .number()
    .min(0, "Protein must be at least 0g")
    .max(500, "Protein must be at most 500g"),
  workout_completed: z.boolean().default(false),
  workout_type: z.string().optional(),
  cardio_completed: z.boolean().default(false),
  cardio_duration: z.coerce.number().optional(),
  water: z.coerce
    .number()
    .min(0, "Water must be at least 0L")
    .max(10, "Water must be at most 10L"),
  sleep: z.coerce
    .number()
    .min(0, "Sleep must be at least 0 hours")
    .max(24, "Sleep must be at most 24 hours"),
  mood: z.enum(MOODS),
  energy: z.coerce
    .number()
    .min(1, "Energy must be at least 1")
    .max(10, "Energy must be at most 10"),
  notes: z.string().optional(),
});

export type CheckinFormData = z.infer<typeof checkinSchema>;

export const profileSchema = z.object({
  goal_weight: z.coerce.number().min(30).max(300).optional(),
  daily_calorie_goal: z.coerce.number().min(500).max(10000).optional(),
  daily_protein_goal: z.coerce.number().min(0).max(500).optional(),
  water_goal: z.coerce.number().min(0).max(10).optional(),
  sleep_goal: z.coerce.number().min(0).max(24).optional(),
  timezone: z.string().optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const magicLinkSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export type MagicLinkFormData = z.infer<typeof magicLinkSchema>;

export const commentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(500),
});

export type CommentFormData = z.infer<typeof commentSchema>;
