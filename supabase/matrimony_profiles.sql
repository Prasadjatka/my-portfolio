-- ============================================================================
-- SoulMatch (Matrimony) Profiles Table & RLS Policies
-- Run this in Supabase Dashboard -> SQL Editor on your existing project.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.matrimony_profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  contact_no TEXT NOT NULL,
  photo_url TEXT DEFAULT '',
  biodata TEXT DEFAULT '',
  is_public BOOLEAN DEFAULT TRUE,
  age INTEGER,
  gender TEXT DEFAULT '',
  looking_for TEXT DEFAULT '',
  religion TEXT DEFAULT '',
  city TEXT DEFAULT '',
  profession TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Enable Row Level Security
ALTER TABLE public.matrimony_profiles ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Public matrimony profiles are viewable by everyone." ON public.matrimony_profiles;
DROP POLICY IF EXISTS "Users can insert their own matrimony profile." ON public.matrimony_profiles;
DROP POLICY IF EXISTS "Users can update their own matrimony profile." ON public.matrimony_profiles;

-- Anyone (or logged-in users) can view public profiles, and users can always view their own profile
CREATE POLICY "Public matrimony profiles are viewable by everyone."
  ON public.matrimony_profiles
  FOR SELECT
  USING (is_public = TRUE OR auth.uid() = id);

-- Authenticated users can insert their own profile
CREATE POLICY "Users can insert their own matrimony profile."
  ON public.matrimony_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Authenticated users can update their own profile
CREATE POLICY "Users can update their own matrimony profile."
  ON public.matrimony_profiles
  FOR UPDATE
  USING (auth.uid() = id);
