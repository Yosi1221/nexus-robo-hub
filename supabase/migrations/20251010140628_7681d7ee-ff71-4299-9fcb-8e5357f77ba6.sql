-- Drop the existing public profiles policy
DROP POLICY IF EXISTS "Public profiles are viewable by authenticated users" ON public.profiles;

-- Create new policies for profiles table
-- Users can only view their own complete profile
CREATE POLICY "Users can view own complete profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Create a secure view for public profile information (excludes email)
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id,
  full_name,
  role,
  avatar_url,
  bio,
  portfolio_url,
  verified,
  created_at
FROM public.profiles;

-- Grant access to the view
GRANT SELECT ON public.public_profiles TO authenticated;

-- Update announcements to use public_profiles in the join
-- (Frontend will need to use public_profiles view instead of profiles table for author info)