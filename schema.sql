
-- 1. PROFILES TABLE
-- Stores user-specific metrics and gamification stats.
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  name TEXT NOT NULL,
  streak INTEGER DEFAULT 0,
  emergency_unlocks INTEGER DEFAULT 3,
  total_focus_time INTEGER DEFAULT 0, -- stored in minutes
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 2. TASKS TABLE
-- Stores the user's "Goal Inventory".
CREATE TABLE public.tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 3. BLOCKED APPS TABLE
-- Stores apps/sites that the user wants to restrict.
CREATE TABLE public.blocked_apps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT 'Smartphone',
  is_blocked BOOLEAN DEFAULT TRUE,
  is_scheduled BOOLEAN DEFAULT FALSE,
  start_time TIME DEFAULT '09:00:00',
  end_time TIME DEFAULT '17:00:00',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 4. ROW LEVEL SECURITY (RLS)
-- Protect data so users only see their own rows.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_apps ENABLE ROW LEVEL SECURITY;

-- Policies for Profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Policies for Tasks
CREATE POLICY "Users can view own tasks" ON public.tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tasks" ON public.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tasks" ON public.tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own tasks" ON public.tasks FOR DELETE USING (auth.uid() = user_id);

-- Policies for Blocked Apps
CREATE POLICY "Users can view own blocked apps" ON public.blocked_apps FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own blocked apps" ON public.blocked_apps FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own blocked apps" ON public.blocked_apps FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own blocked apps" ON public.blocked_apps FOR DELETE USING (auth.uid() = user_id);

-- 5. SEED DATA (EXAMPLE ENTRIES)
-- You can run these manually for a specific user_id to provide defaults.
/*
INSERT INTO public.blocked_apps (user_id, name, icon, is_blocked)
VALUES 
  ('USER_ID_HERE', 'Instagram', 'Instagram', true),
  ('USER_ID_HERE', 'YouTube', 'Youtube', true),
  ('USER_ID_HERE', 'Twitter / X', 'Twitter', true);
*/

-- 6. REAL-TIME ENABLING
-- Enable real-time for these tables if you want multi-device sync without refresh.
begin;
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;
alter publication supabase_realtime add table profiles, tasks, blocked_apps;
