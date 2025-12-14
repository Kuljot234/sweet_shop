-- Add password_hash field to profiles table for custom authentication
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Make profiles table not depend on auth.users
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE public.profiles ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.profiles ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Update RLS policies to work without auth.uid()
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Anyone can view sweets" ON public.sweets;
DROP POLICY IF EXISTS "Only admins can insert sweets" ON public.sweets;
DROP POLICY IF EXISTS "Only admins can update sweets" ON public.sweets;
DROP POLICY IF EXISTS "Only admins can delete sweets" ON public.sweets;
DROP POLICY IF EXISTS "Users can view their own purchases" ON public.purchases;
DROP POLICY IF EXISTS "Admins can view all purchases" ON public.purchases;
DROP POLICY IF EXISTS "Users can create their own purchases" ON public.purchases;
DROP POLICY IF EXISTS "Admins can view all restock history" ON public.restock_history;
DROP POLICY IF EXISTS "Admins can create restock records" ON public.restock_history;

-- Disable RLS temporarily (we'll use service role key for operations)
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.sweets DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.restock_history DISABLE ROW LEVEL SECURITY;

-- Add unique constraint on email
ALTER TABLE public.profiles ADD CONSTRAINT profiles_email_unique UNIQUE (email);
