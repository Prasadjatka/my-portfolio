-- ============================================================================
-- SocialMVP Complete Supabase Setup Script (Idempotent)
-- Run this in Supabase Dashboard -> SQL Editor on your empty project.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT DEFAULT 'default',
  phone TEXT DEFAULT 'default',
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT,
  is_group BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  avatar_url TEXT,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE TABLE IF NOT EXISTS public.participants (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ DEFAULT NOW(),
  last_delivered_at TIMESTAMPTZ,
  is_hidden BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(conversation_id, user_id)
);

ALTER TABLE public.participants ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text',
  media_url TEXT,
  status TEXT DEFAULT 'sent',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE TABLE IF NOT EXISTS public.posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT DEFAULT 'default',
  image_url TEXT DEFAULT 'default',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT DEFAULT 'default',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.call_logs (
  id TEXT PRIMARY KEY,
  caller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  callee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  duration INTEGER DEFAULT 0,
  type TEXT DEFAULT 'audio',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;

CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Conversations
DROP POLICY IF EXISTS "Users can see conversations they are in." ON public.conversations;
DROP POLICY IF EXISTS "Users can see conversations they are in" ON public.conversations;
DROP POLICY IF EXISTS "Users can create conversations." ON public.conversations;
DROP POLICY IF EXISTS "Users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can update conversations they are in" ON public.conversations;

CREATE POLICY "Users can see conversations they are in" ON public.conversations FOR SELECT
USING (
  auth.uid() = created_by OR
  EXISTS (
    SELECT 1 FROM public.participants
    WHERE participants.conversation_id = conversations.id
      AND participants.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create conversations" ON public.conversations FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update conversations they are in" ON public.conversations FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.participants
    WHERE participants.conversation_id = conversations.id
      AND participants.user_id = auth.uid()
  )
);

-- Participants (non-recursive policies)
DROP POLICY IF EXISTS "Users can view participants." ON public.participants;
DROP POLICY IF EXISTS "Users can view participants" ON public.participants;
DROP POLICY IF EXISTS "Users can insert participants." ON public.participants;
DROP POLICY IF EXISTS "Users can insert participants" ON public.participants;
DROP POLICY IF EXISTS "Users can update own participation" ON public.participants;
DROP POLICY IF EXISTS "Users can delete their own participation" ON public.participants;

CREATE POLICY "Users can view participants" ON public.participants FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can insert participants" ON public.participants FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update own participation" ON public.participants FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own participation" ON public.participants FOR DELETE
USING (auth.uid() = user_id);

-- Messages
DROP POLICY IF EXISTS "Participants can read messages." ON public.messages;
DROP POLICY IF EXISTS "Participants can read messages" ON public.messages;
DROP POLICY IF EXISTS "Participants can insert messages." ON public.messages;
DROP POLICY IF EXISTS "Participants can insert messages" ON public.messages;
DROP POLICY IF EXISTS "Participants can update messages" ON public.messages;
DROP POLICY IF EXISTS "Participants can delete messages" ON public.messages;

CREATE POLICY "Participants can read messages" ON public.messages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.participants
    WHERE participants.conversation_id = messages.conversation_id
      AND participants.user_id = auth.uid()
  )
);

CREATE POLICY "Participants can insert messages" ON public.messages FOR INSERT
WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (
    SELECT 1 FROM public.participants
    WHERE participants.conversation_id = messages.conversation_id
      AND participants.user_id = auth.uid()
  )
);

CREATE POLICY "Participants can update messages" ON public.messages FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.participants
    WHERE participants.conversation_id = messages.conversation_id
      AND participants.user_id = auth.uid()
  )
);

CREATE POLICY "Participants can delete messages" ON public.messages FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.participants
    WHERE participants.conversation_id = messages.conversation_id
      AND participants.user_id = auth.uid()
  )
);

-- Posts, Likes, Comments
DROP POLICY IF EXISTS "Posts viewable by everyone" ON public.posts;
DROP POLICY IF EXISTS "Users can create own posts" ON public.posts;
DROP POLICY IF EXISTS "Users can delete own posts" ON public.posts;

CREATE POLICY "Posts viewable by everyone" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Users can create own posts" ON public.posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Users can delete own posts" ON public.posts FOR DELETE USING (auth.uid() = author_id);

DROP POLICY IF EXISTS "Likes viewable by everyone" ON public.post_likes;
DROP POLICY IF EXISTS "Users can like posts" ON public.post_likes;
DROP POLICY IF EXISTS "Users can unlike posts" ON public.post_likes;

CREATE POLICY "Likes viewable by everyone" ON public.post_likes FOR SELECT USING (true);
CREATE POLICY "Users can like posts" ON public.post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike posts" ON public.post_likes FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Comments viewable by everyone" ON public.post_comments;
DROP POLICY IF EXISTS "Users can add comments" ON public.post_comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON public.post_comments;

CREATE POLICY "Comments viewable by everyone" ON public.post_comments FOR SELECT USING (true);
CREATE POLICY "Users can add comments" ON public.post_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON public.post_comments FOR DELETE USING (auth.uid() = user_id);

-- Call Logs
DROP POLICY IF EXISTS "Users can view own call logs" ON public.call_logs;
DROP POLICY IF EXISTS "Users can insert own call logs" ON public.call_logs;
DROP POLICY IF EXISTS "Users can update own call logs" ON public.call_logs;

CREATE POLICY "Users can view own call logs" ON public.call_logs FOR SELECT
USING (auth.uid() = caller_id OR auth.uid() = callee_id);

CREATE POLICY "Users can insert own call logs" ON public.call_logs FOR INSERT
WITH CHECK (auth.uid() = caller_id OR auth.uid() = callee_id);

CREATE POLICY "Users can update own call logs" ON public.call_logs FOR UPDATE
USING (auth.uid() = caller_id OR auth.uid() = callee_id);

-- ============================================================================
-- 3. TRIGGERS & RPC FUNCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name, phone, bio)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', new.email),
    COALESCE(new.raw_user_meta_data->>'phone', 'default'),
    COALESCE(new.raw_user_meta_data->>'bio', 'default')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

CREATE OR REPLACE FUNCTION public.get_conversation_between_users(user1 UUID, user2 UUID)
RETURNS TABLE (id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT c.id
  FROM public.conversations c
  JOIN public.participants p1 ON p1.conversation_id = c.id
  JOIN public.participants p2 ON p2.conversation_id = c.id
  WHERE c.is_group = FALSE
    AND p1.user_id = user1
    AND p2.user_id = user2;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.create_group_conversation(p_name TEXT, p_participant_ids UUID[])
RETURNS UUID AS $$
DECLARE
  v_conv_id UUID;
  v_uid UUID;
BEGIN
  INSERT INTO public.conversations (name, is_group, created_by)
  VALUES (p_name, TRUE, auth.uid())
  RETURNING id INTO v_conv_id;

  -- Add creator
  INSERT INTO public.participants (conversation_id, user_id)
  VALUES (v_conv_id, auth.uid())
  ON CONFLICT (conversation_id, user_id) DO NOTHING;

  -- Add selected participants
  FOREACH v_uid IN ARRAY p_participant_ids
  LOOP
    INSERT INTO public.participants (conversation_id, user_id)
    VALUES (v_conv_id, v_uid)
    ON CONFLICT (conversation_id, user_id) DO NOTHING;
  END LOOP;

  RETURN v_conv_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.reset_password_by_identity(
  p_user_id UUID,
  p_phone TEXT,
  p_new_password TEXT
)
RETURNS VOID AS $$
BEGIN
  IF length(p_new_password) < 6 OR length(p_new_password) > 29 THEN
    RAISE EXCEPTION 'Password must be between 6 and 29 characters';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_user_id AND phone = p_phone
  ) THEN
    RAISE EXCEPTION 'Account verification failed';
  END IF;

  UPDATE auth.users
  SET encrypted_password = crypt(p_new_password, gen_salt('bf')),
      updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, extensions;

GRANT EXECUTE ON FUNCTION public.reset_password_by_identity(UUID, TEXT, TEXT) TO anon, authenticated;

-- ============================================================================
-- 4. STORAGE BUCKETS & POLICIES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('post-images', 'post-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('message-attachments', 'message-attachments', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated users can upload post images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view post images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own post images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own post images" ON storage.objects;

CREATE POLICY "Authenticated users can upload post images" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'post-images');

CREATE POLICY "Anyone can view post images" ON storage.objects
FOR SELECT TO public USING (bucket_id = 'post-images');

CREATE POLICY "Users can delete own post images" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'post-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update own post images" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'post-images' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Allow authenticated upload" ON storage.objects;
DROP POLICY IF EXISTS "Allow public view" ON storage.objects;
DROP POLICY IF EXISTS "Allow individual delete" ON storage.objects;

CREATE POLICY "Allow authenticated upload" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'message-attachments');

CREATE POLICY "Allow public view" ON storage.objects
FOR SELECT TO public USING (bucket_id = 'message-attachments');

CREATE POLICY "Allow individual delete" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'message-attachments' AND auth.uid() = owner);

-- ============================================================================
-- 5. REALTIME PUBLICATION
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'conversations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'participants'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.participants;
  END IF;
END $$;
