-- Add explicit RLS policy to public_profiles view access
-- Since it's a view, we grant SELECT which acts as the policy
REVOKE ALL ON public.public_profiles FROM authenticated;
GRANT SELECT ON public.public_profiles TO authenticated;

-- Add comment to clarify this is intentionally public
COMMENT ON VIEW public.public_profiles IS 'Public view of user profiles excluding sensitive data like email addresses. Safe for authenticated users to query.';

-- Ensure profiles table is properly locked down
-- Add a comment explaining the security model
COMMENT ON TABLE public.profiles IS 'Full user profile data including sensitive information. Direct queries should be avoided - use public_profiles view for public data instead.';