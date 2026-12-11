-- Jet Tutor by Jet Consults Academy — Stage 5 Migration: Partnership Enquiries
-- Run this script in Supabase Dashboard -> SQL Editor.
-- Prerequisite: supabase/security_hardening.sql (public.is_admin() and public.admin_users) must already be applied.
-- Preserves all existing registrations, bookings, enquiries, admin_users, and pricing behaviour.

BEGIN;

CREATE TABLE IF NOT EXISTS public.partnership_enquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    contact_name TEXT NOT NULL,
    organisation_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    organisation_type TEXT NOT NULL,
    enquiry_details TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'website_partnership_section',
    partnership_status TEXT NOT NULL DEFAULT 'New'
        CHECK (partnership_status IN ('New', 'Reviewing', 'Contacted', 'Active', 'Closed')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_partnership_enquiries_created_at
    ON public.partnership_enquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_partnership_enquiries_status
    ON public.partnership_enquiries (partnership_status);

ALTER TABLE public.partnership_enquiries ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies cleanly before recreating
DROP POLICY IF EXISTS "Public can submit partnership enquiries" ON public.partnership_enquiries;
DROP POLICY IF EXISTS "Admins manage partnership enquiries" ON public.partnership_enquiries;

-- Anonymous visitors can ONLY insert validated new partnership enquiries (no SELECT, UPDATE, or DELETE)
CREATE POLICY "Public can submit partnership enquiries"
ON public.partnership_enquiries
FOR INSERT
TO anon
WITH CHECK (
    partnership_status = 'New'
    AND length(trim(contact_name)) > 0
    AND length(trim(organisation_name)) > 0
    AND length(trim(email)) > 3
    AND length(trim(phone)) >= 7
    AND length(trim(organisation_type)) > 0
    AND length(trim(enquiry_details)) >= 10
);

-- Only verified administrators in public.admin_users can read, update, or delete partnership enquiries
CREATE POLICY "Admins manage partnership enquiries"
ON public.partnership_enquiries
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

COMMIT;
