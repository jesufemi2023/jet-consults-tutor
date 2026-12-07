-- JetTutor Stage 3 Migration: Structured Free Introductory Lesson Enquiries
-- Run this script in Supabase Dashboard -> SQL Editor.
-- Prerequisite: supabase/security_hardening.sql (public.is_admin() and public.admin_users) must already be applied.
-- Preserves all existing registrations, bookings, admin_users, and pricing behaviour.

BEGIN;

CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    parent_name TEXT NOT NULL,
    parent_email TEXT,
    country TEXT NOT NULL DEFAULT 'United Kingdom',
    child_grade TEXT NOT NULL,
    programme TEXT NOT NULL,
    learning_format TEXT NOT NULL,
    learning_goals TEXT,
    source TEXT NOT NULL DEFAULT 'whatsapp_intro_modal',
    enquiry_status TEXT NOT NULL DEFAULT 'New'
        CHECK (enquiry_status IN ('New', 'Contacted', 'Trial Scheduled', 'Converted', 'Closed')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at
    ON public.enquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enquiries_status
    ON public.enquiries (enquiry_status);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies cleanly before recreating
DROP POLICY IF EXISTS "Public can insert new enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admins manage enquiries" ON public.enquiries;

-- Anonymous visitors can only submit new intro-lesson requests (no SELECT, UPDATE, or DELETE)
CREATE POLICY "Public can insert new enquiries"
ON public.enquiries
FOR INSERT
TO anon
WITH CHECK (
    enquiry_status = 'New'
    AND length(trim(parent_name)) > 0
    AND length(trim(country)) > 0
    AND length(trim(child_grade)) > 0
    AND length(trim(programme)) > 0
    AND length(trim(learning_format)) > 0
    AND (
        parent_email IS NULL
        OR length(trim(parent_email)) = 0
        OR length(trim(parent_email)) > 3
    )
);

-- Only verified administrators in public.admin_users can read, update, or delete enquiries
CREATE POLICY "Admins manage enquiries"
ON public.enquiries
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

COMMIT;
