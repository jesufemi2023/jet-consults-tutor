-- Create registrations table
CREATE TABLE IF NOT EXISTS public.registrations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    parent_name TEXT NOT NULL,
    parent_email TEXT NOT NULL,
    parent_whatsapp TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'United States',
    student_name TEXT NOT NULL,
    grade TEXT NOT NULL,
    school_name TEXT NOT NULL,
    subjects TEXT[] NOT NULL,
    character_focus TEXT,
    total_monthly_fee NUMERIC NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Migration for existing registrations tables
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS parent_name TEXT;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS parent_email TEXT;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS parent_whatsapp TEXT;
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS country TEXT DEFAULT 'United States';
ALTER TABLE public.registrations ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'Pending';

-- Enable RLS for registrations
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts to registrations
DROP POLICY IF EXISTS "Allow anonymous inserts to registrations" ON public.registrations;
CREATE POLICY "Allow anonymous inserts to registrations"
ON public.registrations
FOR INSERT
TO anon
WITH CHECK (true);

-- Allowed anonymous read and modify to registrations for simplicity (In a real app, use authentication!)
DROP POLICY IF EXISTS "Allow anonymous read to registrations" ON public.registrations;
CREATE POLICY "Allow anonymous read to registrations"
ON public.registrations
FOR SELECT
TO anon
USING (true);

DROP POLICY IF EXISTS "Allow anonymous update to registrations" ON public.registrations;
CREATE POLICY "Allow anonymous update to registrations"
ON public.registrations
FOR UPDATE
TO anon
USING (true);

DROP POLICY IF EXISTS "Allow anonymous delete to registrations" ON public.registrations;
CREATE POLICY "Allow anonymous delete to registrations"
ON public.registrations
FOR DELETE
TO anon
USING (true);

-- Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    parent_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    booking_date DATE NOT NULL,
    booking_time TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for bookings
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts to bookings
DROP POLICY IF EXISTS "Allow anonymous inserts to bookings" ON public.bookings;
CREATE POLICY "Allow anonymous inserts to bookings"
ON public.bookings
FOR INSERT
TO anon
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anonymous read to bookings" ON public.bookings;
CREATE POLICY "Allow anonymous read to bookings"
ON public.bookings
FOR SELECT
TO anon
USING (true);

DROP POLICY IF EXISTS "Allow anonymous update to bookings" ON public.bookings;
CREATE POLICY "Allow anonymous update to bookings"
ON public.bookings
FOR UPDATE
TO anon
USING (true);

DROP POLICY IF EXISTS "Allow anonymous delete to bookings" ON public.bookings;
CREATE POLICY "Allow anonymous delete to bookings"
ON public.bookings
FOR DELETE
TO anon
USING (true);
