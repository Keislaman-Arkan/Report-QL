-- ============================================================================
-- Migrasi Autentikasi ke Supabase Auth & RLS (Hardened)
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Tambahkan kolom user_id yang terhubung ke auth.users pada tabel users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_user_id
  ON public.users (user_id)
  WHERE user_id IS NOT NULL;

-- 2. Fungsi helper SECURITY DEFINER untuk cek role pemanggil dari auth.uid()
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.users WHERE user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT role = 'admin' FROM public.users WHERE user_id = auth.uid() LIMIT 1), false);
$$;

-- 3. RPC SECURITY DEFINER untuk mode Siswa (tanpa membuka SELECT anon ke tabel students/reports)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.verify_student_login(p_identifier text, p_password text)
RETURNS TABLE(id uuid, name text, grade text, kelas text, nis text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  rec record;
  stored text;
  parts text[];
  computed_hex text;
  matched boolean := false;
BEGIN
  FOR rec IN
    SELECT s.id, s.name, s.grade, s.kelas, s.nis, s.password
    FROM public.students s
    WHERE s.nis = p_identifier OR lower(s.name) = lower(p_identifier)
  LOOP
    stored := COALESCE(NULLIF(rec.password, ''), NULLIF(rec.nis, ''), '123456');
    IF stored LIKE 'sha256:%' THEN
      parts := string_to_array(stored, ':');
      IF array_length(parts, 1) = 3 THEN
        computed_hex := encode(digest(parts[2] || ':' || p_password, 'sha256'), 'hex');
        matched := (stored = ('sha256:' || parts[2] || ':' || computed_hex));
      END IF;
    ELSE
      matched := (stored = p_password);
    END IF;

    IF matched THEN
      id := rec.id;
      name := rec.name;
      grade := rec.grade;
      kelas := rec.kelas;
      nis := rec.nis;
      RETURN NEXT;
      RETURN;
    END IF;
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_student_login(text, text) TO anon, authenticated;

-- 4. Aktifkan Row Level Security (RLS) pada tabel-tabel utama
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 5. Kebijakan SELECT:
-- users, students, dan reports hanya dapat dibaca oleh staff (authenticated)
DROP POLICY IF EXISTS "users_select_policy" ON public.users;
CREATE POLICY "users_select_policy" ON public.users
  FOR SELECT TO authenticated
  USING (public.current_user_role() IN ('admin', 'guru') OR user_id = auth.uid());

DROP POLICY IF EXISTS "students_select_policy" ON public.students;
CREATE POLICY "students_select_policy" ON public.students
  FOR SELECT TO authenticated
  USING (public.current_user_role() IN ('admin', 'guru'));

DROP POLICY IF EXISTS "reports_select_policy" ON public.reports;
CREATE POLICY "reports_select_policy" ON public.reports
  FOR SELECT TO authenticated
  USING (public.current_user_role() IN ('admin', 'guru'));

DROP POLICY IF EXISTS "settings_select_policy" ON public.settings;
CREATE POLICY "settings_select_policy" ON public.settings
  FOR SELECT TO authenticated, anon
  USING (true);

-- 6. Kebijakan Tulis (INSERT, UPDATE, DELETE) berbasis role:
-- public.users: Admin penuh; non-admin hanya boleh mengubah profil sendiri tanpa mengubah role
DROP POLICY IF EXISTS "users_write_authenticated" ON public.users;
DROP POLICY IF EXISTS "users_insert_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_policy" ON public.users;
DROP POLICY IF EXISTS "users_delete_admin" ON public.users;

CREATE POLICY "users_insert_admin" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "users_update_policy" ON public.users
  FOR UPDATE TO authenticated
  USING (public.is_admin() OR user_id = auth.uid())
  WITH CHECK (
    public.is_admin()
    OR (user_id = auth.uid() AND role = public.current_user_role())
  );

CREATE POLICY "users_delete_admin" ON public.users
  FOR DELETE TO authenticated
  USING (public.is_admin());

-- public.students & public.reports: hanya guru dan admin
DROP POLICY IF EXISTS "students_write_authenticated" ON public.students;
CREATE POLICY "students_write_authenticated" ON public.students
  FOR ALL TO authenticated
  USING (public.current_user_role() IN ('admin', 'guru'))
  WITH CHECK (public.current_user_role() IN ('admin', 'guru'));

DROP POLICY IF EXISTS "reports_write_authenticated" ON public.reports;
CREATE POLICY "reports_write_authenticated" ON public.reports
  FOR ALL TO authenticated
  USING (public.current_user_role() IN ('admin', 'guru'))
  WITH CHECK (public.current_user_role() IN ('admin', 'guru'));

-- public.settings: pengaturan kurikulum, grade_kelas_map, dan feature flags khusus Admin;
-- halaqoh_list & raport_student_* boleh ditulis oleh Guru/Admin
DROP POLICY IF EXISTS "settings_write_authenticated" ON public.settings;
CREATE POLICY "settings_write_authenticated" ON public.settings
  FOR ALL TO authenticated
  USING (
    public.is_admin()
    OR (
      public.current_user_role() = 'guru'
      AND (subject = 'halaqoh_list' OR subject LIKE 'raport_student_%')
    )
  )
  WITH CHECK (
    public.is_admin()
    OR (
      public.current_user_role() = 'guru'
      AND (subject = 'halaqoh_list' OR subject LIKE 'raport_student_%')
    )
  );

-- 7. Jalankan perintah di bawah INI HANYA SETELAH semua akun lama selesai dimigrasi
--    menggunakan skrip migrate-auth.js dan diverifikasi bisa login via Supabase Auth:
-- ALTER TABLE public.users DROP COLUMN IF EXISTS password;
