-- JetTutor Supabase Security Hardening Script (DRAFT — Review before running in Supabase SQL Editor)
-- Preserves all existing registrations, bookings, and pricing behaviour.
-- Does NOT create or alter any pricing tables.

BEGIN;

-- 1. Administrator allowlist table (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.admin_users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read own admin record" ON public.admin_users;
CREATE POLICY "Admins can read own admin record"
ON public.admin_users
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 2. Security-definer helper for admin RLS and frontend role checks
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 3. Ensure RLS is enabled on parent lead tables
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- 4. Drop legacy permissive anonymous policies
DROP POLICY IF EXISTS "Allow anonymous read to registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow anonymous update to registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow anonymous delete to registrations" ON public.registrations;
DROP POLICY IF EXISTS "Allow anonymous inserts to registrations" ON public.registrations;
DROP POLICY IF EXISTS "Public can insert pending registrations" ON public.registrations;

DROP POLICY IF EXISTS "Allow anonymous read to bookings" ON public.bookings;
DROP POLICY IF EXISTS "Allow anonymous update to bookings" ON public.bookings;
DROP POLICY IF EXISTS "Allow anonymous delete to bookings" ON public.bookings;
DROP POLICY IF EXISTS "Allow anonymous inserts to bookings" ON public.bookings;
DROP POLICY IF EXISTS "Public can insert bookings" ON public.bookings;

-- 5. Controlled anonymous INSERT policies (public forms only; no anonymous SELECT/UPDATE/DELETE)
CREATE POLICY "Public can insert pending registrations"
ON public.registrations
FOR INSERT
TO anon
WITH CHECK (
    payment_status = 'Pending'
    AND length(trim(parent_name)) > 0
    AND length(trim(parent_email)) > 3
    AND length(trim(parent_whatsapp)) >= 7
    AND length(trim(student_name)) > 0
    AND coalesce(array_length(subjects, 1), 0) >= 1
    AND total_monthly_fee >= 0
);

CREATE POLICY "Public can insert bookings"
ON public.bookings
FOR INSERT
TO anon
WITH CHECK (
    length(trim(parent_name)) > 0
    AND length(trim(email)) > 3
    AND length(trim(phone)) >= 7
);

-- 6. Admin-only full management policies for authenticated admins
DROP POLICY IF EXISTS "Admins manage registrations" ON public.registrations;
CREATE POLICY "Admins manage registrations"
ON public.registrations
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage bookings" ON public.bookings;
CREATE POLICY "Admins manage bookings"
ON public.bookings
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

COMMIT;

-- AFTER creating your admin user in Supabase Dashboard -> Authentication -> Users,
-- run this command with that user's UUID and email:
-- INSERT INTO public.admin_users (user_id, email)
-- VALUES ('<ADMIN_AUTH_USER_UUID>', 'consultsjet@gmail.com')
-- ON CONFLICT (user_id) DO NOTHING;
