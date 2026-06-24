-- Fix: "Failed to create user: Database error creating new user"
-- Run this in Supabase Dashboard > SQL Editor, then retry creating the user.

-- 1. Ensure profiles table exists (safe to re-run)
CREATE TABLE IF NOT EXISTS public.profiles (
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

-- 2. Fix trigger functions (search_path + explicit public schema)
CREATE OR REPLACE FUNCTION public.enforce_max_users()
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

CREATE OR REPLACE FUNCTION public.enforce_allowed_emails()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF lower(NEW.email) NOT IN (
    'sidharthrk47@gmail.com',
    'tanmayjayanthi2005@gmail.com'
  ) THEN
    RAISE EXCEPTION 'Email not allowed: %', NEW.email;
  END IF;

  NEW.email := lower(NEW.email);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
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

DROP TRIGGER IF EXISTS check_max_users ON public.profiles;
CREATE TRIGGER check_max_users
  BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_max_users();

DROP TRIGGER IF EXISTS check_allowed_emails ON public.profiles;
CREATE TRIGGER check_allowed_emails
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_allowed_emails();

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
