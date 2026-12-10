-- ============================================================================
-- SoulMatch (Matrimony) Profiles & Interests Tables + RLS Policies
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
  height TEXT DEFAULT '',
  marital_status TEXT DEFAULT 'Never Married',
  education TEXT DEFAULT '',
  income TEXT DEFAULT '',
  mother_tongue TEXT DEFAULT '',
  diet TEXT DEFAULT '',
  hobbies TEXT DEFAULT '',
  partner_preferences TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Safe migrations for existing matrimony_profiles tables
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS height TEXT DEFAULT '';
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS marital_status TEXT DEFAULT 'Never Married';
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS education TEXT DEFAULT '';
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS income TEXT DEFAULT '';
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS mother_tongue TEXT DEFAULT '';
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS diet TEXT DEFAULT '';
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS hobbies TEXT DEFAULT '';
ALTER TABLE public.matrimony_profiles ADD COLUMN IF NOT EXISTS partner_preferences TEXT DEFAULT '';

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

-- ============================================================================
-- SoulMatch Interests Tracking Table (Sent & Received)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.matrimony_interests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(sender_id, receiver_id)
);

ALTER TABLE public.matrimony_interests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their sent or received interests." ON public.matrimony_interests;
DROP POLICY IF EXISTS "Users can send interests." ON public.matrimony_interests;
DROP POLICY IF EXISTS "Users can update received interests." ON public.matrimony_interests;
DROP POLICY IF EXISTS "Users can delete their sent interests." ON public.matrimony_interests;

CREATE POLICY "Users can view their sent or received interests."
  ON public.matrimony_interests
  FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send interests."
  ON public.matrimony_interests
  FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update received interests."
  ON public.matrimony_interests
  FOR UPDATE
  USING (auth.uid() = receiver_id OR auth.uid() = sender_id);

CREATE POLICY "Users can delete their sent interests."
  ON public.matrimony_interests
  FOR DELETE
  USING (auth.uid() = sender_id);

-- ============================================================================
-- SoulMatch Contact Info Requests Table (Request -> Approve -> Reveal)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.matrimony_contact_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(sender_id, receiver_id)
);

ALTER TABLE public.matrimony_contact_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their sent or received contact requests." ON public.matrimony_contact_requests;
DROP POLICY IF EXISTS "Users can send contact requests." ON public.matrimony_contact_requests;
DROP POLICY IF EXISTS "Users can update received contact requests." ON public.matrimony_contact_requests;
DROP POLICY IF EXISTS "Users can delete their sent contact requests." ON public.matrimony_contact_requests;

CREATE POLICY "Users can view their sent or received contact requests."
  ON public.matrimony_contact_requests
  FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send contact requests."
  ON public.matrimony_contact_requests
  FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update received contact requests."
  ON public.matrimony_contact_requests
  FOR UPDATE
  USING (auth.uid() = receiver_id OR auth.uid() = sender_id);

CREATE POLICY "Users can delete their sent contact requests."
  ON public.matrimony_contact_requests
  FOR DELETE
  USING (auth.uid() = sender_id);

-- ============================================================================
-- Forgot Password RPC (Verifies matrimony_profiles email/id + contact_no)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.reset_matrimony_password_by_identity(
  p_user_id UUID,
  p_contact_no TEXT,
  p_new_password TEXT
)
RETURNS VOID AS $$
BEGIN
  IF length(p_new_password) < 6 OR length(p_new_password) > 29 THEN
    RAISE EXCEPTION 'Password must be between 6 and 29 characters';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.matrimony_profiles
    WHERE id = p_user_id AND contact_no = p_contact_no
  ) THEN
    RAISE EXCEPTION 'Account verification failed';
  END IF;

  UPDATE auth.users
  SET encrypted_password = crypt(p_new_password, gen_salt('bf')),
      updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, extensions;

GRANT EXECUTE ON FUNCTION public.reset_matrimony_password_by_identity(UUID, TEXT, TEXT) TO anon, authenticated;
