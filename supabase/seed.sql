-- Fit Pact Seed Data
-- Run AFTER creating users via Supabase Auth and AFTER schema.sql

-- Update profiles with seed data (replace UUIDs with actual auth user IDs)
-- You can find user IDs in Supabase Dashboard > Authentication > Users

-- Example: Update Sidharth's profile
-- UPDATE profiles SET
--   name = 'Sidharth',
--   starting_weight = 72.5,
--   goal_weight = 68.0,
--   daily_calorie_goal = 2400,
--   daily_protein_goal = 150,
--   water_goal = 3.5,
--   sleep_goal = 8,
--   timezone = 'Asia/Kolkata'
-- WHERE email = 'sidharth@example.com';

-- Example: Update Tanmay's profile
-- UPDATE profiles SET
--   name = 'Tanmay',
--   starting_weight = 78.0,
--   goal_weight = 72.0,
--   daily_calorie_goal = 2600,
--   daily_protein_goal = 160,
--   water_goal = 3.0,
--   sleep_goal = 7.5,
--   timezone = 'America/New_York'
-- WHERE email = 'tanmay@example.com';

-- Seed default challenges
INSERT INTO challenges (title, description, target_value, challenge_type) VALUES
  ('60-Day Transformation', 'Complete daily check-ins for 60 consecutive days', 60, 'checkin_streak'),
  ('100 km Walk Challenge', 'Walk a total of 100 km through cardio sessions', 100, 'cardio_km'),
  ('30 Consecutive Workout Days', 'Complete workouts for 30 days in a row', 30, 'workout_streak'),
  ('No Junk Food Challenge', 'Stay within calorie goals for 14 days', 14, 'calorie_goal')
ON CONFLICT DO NOTHING;

-- Initialize challenge progress for both users (run after users exist)
-- INSERT INTO challenge_progress (challenge_id, user_id, current_value, status)
-- SELECT c.id, p.id, 0, 'active'
-- FROM challenges c
-- CROSS JOIN profiles p;

-- Sample check-in data generator (optional, for testing)
-- Generates 14 days of sample data for a user
/*
DO $$
DECLARE
  uid UUID;
  d DATE;
  i INTEGER;
BEGIN
  SELECT id INTO uid FROM profiles WHERE email = 'sidharth@example.com';

  FOR i IN 0..13 LOOP
    d := CURRENT_DATE - i;
    INSERT INTO daily_checkins (
      user_id, date, weight, calories, protein,
      workout_completed, workout_type, cardio_completed, cardio_duration,
      water, sleep, mood, energy, notes
    ) VALUES (
      uid, d,
      72.5 - (i * 0.1),
      2200 + (random() * 400)::int,
      130 + (random() * 40)::int,
      i % 3 != 0,
      CASE WHEN i % 3 != 0 THEN
        (ARRAY['Chest + Triceps', 'Back + Biceps', 'Legs', 'Shoulders', 'Full Body'])[1 + (i % 5)]
      ELSE NULL END,
      i % 2 = 0,
      CASE WHEN i % 2 = 0 THEN 30 + (random() * 30)::int ELSE NULL END,
      2.5 + (random() * 1.5),
      6.5 + (random() * 2),
      (ARRAY['Excellent', 'Good', 'Good', 'Neutral', 'Good'])[1 + (i % 5)],
      5 + (random() * 4)::int,
      CASE WHEN i = 0 THEN 'Great start to the week!' ELSE NULL END
    ) ON CONFLICT (user_id, date) DO NOTHING;
  END LOOP;
END $$;
*/
