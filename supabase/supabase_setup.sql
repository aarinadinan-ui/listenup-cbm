-- ============================================================
-- ListenUp! CBM English Learning Platform — Database Setup
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PROFILES TABLE (Students & Admins)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT 'Student',
  student_id_number text NOT NULL DEFAULT '',
  avatar_url text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Helper: Security Definer check for Admin (avoids RLS recursion)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Trigger: Auto-create profile on new signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, student_id_number, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), split_part(COALESCE(NEW.email, 'Student'), '@', 1)),
    COALESCE(TRIM(NEW.raw_user_meta_data->>'student_id_number'), ''),
    'student'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: Prevent non-admin users from escalating their own role via API
-- (Allows Supabase Dashboard SQL/Table Editor edits where auth.uid() IS NULL)
CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Permission denied: only admins can modify user roles.';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;
CREATE TRIGGER protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- 2. EXERCISES TABLE (Full CRUD for Listening, Reading, Speaking)
CREATE TABLE IF NOT EXISTS public.exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  skill text NOT NULL CHECK (skill IN ('listening', 'reading', 'speaking')),
  level text NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  cefr text NOT NULL DEFAULT 'A2',
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  audio_url text NOT NULL DEFAULT '',
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_exercises_skill_level ON public.exercises(skill, level);

-- 3. TEST ATTEMPTS TABLE (Summary per completed exercise)
CREATE TABLE IF NOT EXISTS public.test_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exercise_id uuid REFERENCES public.exercises(id) ON DELETE SET NULL,
  exercise_title text NOT NULL,
  skill text NOT NULL CHECK (skill IN ('listening', 'reading', 'speaking')),
  level text NOT NULL,
  accuracy_pct integer NOT NULL DEFAULT 0,
  cbm_score integer NOT NULL DEFAULT 0,
  cbm_max_score integer NOT NULL DEFAULT 3,
  avg_confidence numeric(4,2) NOT NULL DEFAULT 1.00,
  calibration_bias numeric(6,2) NOT NULL DEFAULT 0.00,
  calibration_status text NOT NULL DEFAULT 'Well-Calibrated',
  mastery_count integer NOT NULL DEFAULT 0,
  underconfident_count integer NOT NULL DEFAULT 0,
  gap_count integer NOT NULL DEFAULT 0,
  misconception_count integer NOT NULL DEFAULT 0,
  assessment_mode text NOT NULL DEFAULT 'auto' CHECK (assessment_mode IN ('auto', 'self_assessed')),
  replay_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attempts_user ON public.test_attempts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_exercise ON public.test_attempts(exercise_id);

-- 4. ITEM RESPONSES TABLE (Granular per-question CBM analytics)
CREATE TABLE IF NOT EXISTS public.item_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id uuid NOT NULL REFERENCES public.test_attempts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exercise_id uuid REFERENCES public.exercises(id) ON DELETE SET NULL,
  exercise_title text NOT NULL,
  skill text NOT NULL CHECK (skill IN ('listening', 'reading', 'speaking')),
  level text NOT NULL,
  item_key text NOT NULL,
  item_label text NOT NULL,
  user_answer text NOT NULL DEFAULT '',
  expected_answer text NOT NULL DEFAULT '',
  is_correct boolean NOT NULL,
  accuracy_pct integer NOT NULL DEFAULT 0,
  confidence_level integer NOT NULL CHECK (confidence_level IN (1, 2, 3)),
  cbm_points integer NOT NULL,
  quadrant text NOT NULL CHECK (quadrant IN ('mastery', 'underconfident', 'gap', 'misconception')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_responses_exercise ON public.item_responses(exercise_id, item_key);
CREATE INDEX IF NOT EXISTS idx_responses_user ON public.item_responses(user_id, created_at DESC);

-- 5. TEAM MEMBERS TABLE (Unlimited About Us CRUD)
CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role_title text NOT NULL DEFAULT 'Team Member',
  nim_or_info text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  photo_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- EXERCISES POLICIES
DROP POLICY IF EXISTS "exercises_select_published_or_admin" ON public.exercises;
CREATE POLICY "exercises_select_published_or_admin" ON public.exercises
  FOR SELECT USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "exercises_admin_insert" ON public.exercises;
CREATE POLICY "exercises_admin_insert" ON public.exercises
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "exercises_admin_update" ON public.exercises;
CREATE POLICY "exercises_admin_update" ON public.exercises
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "exercises_admin_delete" ON public.exercises;
CREATE POLICY "exercises_admin_delete" ON public.exercises
  FOR DELETE USING (public.is_admin());

-- TEST ATTEMPTS POLICIES
DROP POLICY IF EXISTS "attempts_select_own_or_admin" ON public.test_attempts;
CREATE POLICY "attempts_select_own_or_admin" ON public.test_attempts
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "attempts_insert_own" ON public.test_attempts;
CREATE POLICY "attempts_insert_own" ON public.test_attempts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "attempts_delete_admin" ON public.test_attempts;
CREATE POLICY "attempts_delete_admin" ON public.test_attempts
  FOR DELETE USING (public.is_admin());

-- ITEM RESPONSES POLICIES
DROP POLICY IF EXISTS "responses_select_own_or_admin" ON public.item_responses;
CREATE POLICY "responses_select_own_or_admin" ON public.item_responses
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "responses_insert_own" ON public.item_responses;
CREATE POLICY "responses_insert_own" ON public.item_responses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "responses_delete_admin" ON public.item_responses;
CREATE POLICY "responses_delete_admin" ON public.item_responses
  FOR DELETE USING (public.is_admin());

-- TEAM MEMBERS POLICIES
DROP POLICY IF EXISTS "team_select_public" ON public.team_members;
CREATE POLICY "team_select_public" ON public.team_members
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "team_admin_insert" ON public.team_members;
CREATE POLICY "team_admin_insert" ON public.team_members
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "team_admin_update" ON public.team_members;
CREATE POLICY "team_admin_update" ON public.team_members
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "team_admin_delete" ON public.team_members;
CREATE POLICY "team_admin_delete" ON public.team_members
  FOR DELETE USING (public.is_admin());

-- ============================================================
-- STORAGE BUCKET FOR TEAM PHOTOS, AVATARS & OPTIONAL MP3 AUDIO
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "media_public_read" ON storage.objects;
CREATE POLICY "media_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'media');

DROP POLICY IF EXISTS "media_authenticated_upload" ON storage.objects;
CREATE POLICY "media_authenticated_upload" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'media'
    AND auth.role() = 'authenticated'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = 'avatars'
    )
  );

DROP POLICY IF EXISTS "media_admin_update" ON storage.objects;
CREATE POLICY "media_admin_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'media' AND (public.is_admin() OR owner = auth.uid()));

DROP POLICY IF EXISTS "media_admin_delete" ON storage.objects;
CREATE POLICY "media_admin_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'media' AND (public.is_admin() OR owner = auth.uid()));

-- 1. Berikan izin akses dasar ke role anon & authenticated
--    (Keamanan baris tetap dijaga ketat oleh RLS Policy)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.exercises TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.exercises TO authenticated;

GRANT SELECT ON public.team_members TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.team_members TO authenticated;

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.test_attempts TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.item_responses TO authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- 2. Pastikan akun yang sudah terlanjur daftar pasti punya data di tabel profiles
INSERT INTO public.profiles (id, email, full_name, student_id_number, role)
SELECT
  u.id,
  COALESCE(u.email, ''),
  COALESCE(NULLIF(TRIM(u.raw_user_meta_data->>'full_name'), ''), split_part(COALESCE(u.email, 'Student'), '@', 1)),
  COALESCE(TRIM(u.raw_user_meta_data->>'student_id_number'), ''),
  'student'
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id);

-- 3. Cek jumlah soal di database (harus muncul: listening 18, reading 12, speaking 18)
SELECT skill, COUNT(*) AS total_exercises
FROM public.exercises
GROUP BY skill
ORDER BY skill;