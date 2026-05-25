-- Add username field to profiles for credential-based login
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

CREATE INDEX IF NOT EXISTS profiles_username_idx ON public.profiles (username);
