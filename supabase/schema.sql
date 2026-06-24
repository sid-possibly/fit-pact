-- Fit Pact Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  starting_weight NUMERIC,
  goal_weight NUMERIC,
  daily_calorie_goal INTEGER DEFAULT 2500,
  daily_protein_goal INTEGER DEFAULT 150,
  water_goal NUMERIC DEFAULT 3,
  sleep_goal NUMERIC DEFAULT 8,
  timezone TEXT DEFAULT 'UTC',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Daily check-ins
CREATE TABLE IF NOT EXISTS daily_checkins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  weight NUMERIC NOT NULL,
  calories INTEGER NOT NULL,
  protein INTEGER NOT NULL,
  workout_completed BOOLEAN DEFAULT FALSE,
  workout_type TEXT,
  cardio_completed BOOLEAN DEFAULT FALSE,
  cardio_duration INTEGER,
  water NUMERIC DEFAULT 0,
  sleep NUMERIC DEFAULT 0,
  mood TEXT NOT NULL CHECK (mood IN ('Excellent', 'Good', 'Neutral', 'Bad', 'Terrible')),
  energy INTEGER NOT NULL CHECK (energy >= 1 AND energy <= 10),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, date)
);

-- Progress photos
CREATE TABLE IF NOT EXISTS progress_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  photo_type TEXT NOT NULL CHECK (photo_type IN ('front', 'side', 'back')),
  weight NUMERIC,
  uploaded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Feed reactions
CREATE TABLE IF NOT EXISTS feed_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  feed_item_id UUID NOT NULL REFERENCES daily_checkins(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reaction TEXT NOT NULL CHECK (reaction IN ('🔥', '💪', '👏', '😭', '💀')),
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(feed_item_id, user_id, reaction)
);

-- Comments
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  feed_item_id UUID NOT NULL REFERENCES daily_checkins(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Challenges
CREATE TABLE IF NOT EXISTS challenges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  target_value INTEGER NOT NULL,
  challenge_type TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Challenge progress
CREATE TABLE IF NOT EXISTS challenge_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  challenge_id UUID NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  current_value INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed')),
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(challenge_id, user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_daily_checkins_user_date ON daily_checkins(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_progress_photos_user ON progress_photos(user_id, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_feed_reactions_item ON feed_reactions(feed_item_id);
CREATE INDEX IF NOT EXISTS idx_comments_item ON comments(feed_item_id);
CREATE INDEX IF NOT EXISTS idx_challenge_progress_user ON challenge_progress(user_id);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_progress ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Daily check-ins policies
CREATE POLICY "Users can view all check-ins" ON daily_checkins
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own check-ins" ON daily_checkins
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own check-ins within 24h" ON daily_checkins
  FOR UPDATE TO authenticated
  USING (
    auth.uid() = user_id
    AND created_at > NOW() - INTERVAL '24 hours'
  );

-- Progress photos policies
CREATE POLICY "Users can view all progress photos" ON progress_photos
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own photos" ON progress_photos
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own photos" ON progress_photos
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Feed reactions policies
CREATE POLICY "Users can view all reactions" ON feed_reactions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own reactions" ON feed_reactions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reactions" ON feed_reactions
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Users can view all comments" ON comments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert own comments" ON comments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments" ON comments
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Challenges policies
CREATE POLICY "Users can view all challenges" ON challenges
  FOR SELECT TO authenticated USING (true);

-- Challenge progress policies
CREATE POLICY "Users can view all challenge progress" ON challenge_progress
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own challenge progress" ON challenge_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Function: enforce max 2 users
CREATE OR REPLACE FUNCTION enforce_max_users()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (SELECT COUNT(*) FROM public.profiles) >= 2 THEN
    RAISE EXCEPTION 'Maximum of 2 users allowed';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER check_max_users
  BEFORE INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION enforce_max_users();

-- Function: enforce allowed emails
CREATE OR REPLACE FUNCTION enforce_allowed_emails()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF lower(NEW.email) NOT IN ('sidharthrk47@gmail.com', 'tanmayjayanthi2005@gmail.com') THEN
    RAISE EXCEPTION 'Email not allowed: %', NEW.email;
  END IF;

  NEW.email := lower(NEW.email);
  RETURN NEW;
END;
$$;

CREATE TRIGGER check_allowed_emails
  BEFORE INSERT OR UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION enforce_allowed_emails();

-- Function: auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, timezone)
  VALUES (
    NEW.id,
    lower(NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(lower(NEW.email), '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE daily_checkins;
ALTER PUBLICATION supabase_realtime ADD TABLE feed_reactions;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
ALTER PUBLICATION supabase_realtime ADD TABLE challenge_progress;

-- Storage bucket for progress photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('progress-photos', 'progress-photos', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'progress-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Anyone can view progress photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'progress-photos');

CREATE POLICY "Users can delete own photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'progress-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
