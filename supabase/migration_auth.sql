-- ============================================================================
-- Migrasi Autentikasi ke Supabase Auth & RLS
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Tambahkan kolom user_id yang terhubung ke auth.users pada tabel users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_user_id
  ON public.users (user_id)
  WHERE user_id IS NOT NULL;

-- 2. Aktifkan Row Level Security (RLS) pada tabel-tabel utama
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 3. Kebijakan SELECT:
-- Catatan: Mode Siswa (students) & Pengunjung (visitor) tetap dipertahankan tanpa
-- Supabase Auth sehingga anon tetap diizinkan melakukan SELECT.
DROP POLICY IF EXISTS "users_select_policy" ON public.users;
CREATE POLICY "users_select_policy" ON public.users
  FOR SELECT TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "students_select_policy" ON public.students;
CREATE POLICY "students_select_policy" ON public.students
  FOR SELECT TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "reports_select_policy" ON public.reports;
CREATE POLICY "reports_select_policy" ON public.reports
  FOR SELECT TO authenticated, anon
  USING (true);

DROP POLICY IF EXISTS "settings_select_policy" ON public.settings;
CREATE POLICY "settings_select_policy" ON public.settings
  FOR SELECT TO authenticated, anon
  USING (true);

-- 4. Kebijakan Tulis (INSERT, UPDATE, DELETE) hanya untuk pengguna authenticated (Guru/Admin)
DROP POLICY IF EXISTS "users_write_authenticated" ON public.users;
CREATE POLICY "users_write_authenticated" ON public.users
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "students_write_authenticated" ON public.students;
CREATE POLICY "students_write_authenticated" ON public.students
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "reports_write_authenticated" ON public.reports;
CREATE POLICY "reports_write_authenticated" ON public.reports
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "settings_write_authenticated" ON public.settings;
CREATE POLICY "settings_write_authenticated" ON public.settings
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

-- 5. Jalankan perintah di bawah INI HANYA SETELAH semua akun lama selesai dimigrasi
--    menggunakan skrip migrate-auth.js dan diverifikasi bisa login via Supabase Auth:
-- ALTER TABLE public.users DROP COLUMN IF EXISTS password;
