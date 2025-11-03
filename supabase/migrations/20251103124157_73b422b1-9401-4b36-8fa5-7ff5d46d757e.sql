-- Create admin user with secure credentials
-- Insert admin role assignment
-- Note: The actual user will be created through Supabase Auth signup
-- This creates a role entry that will be linked when the admin signs up

-- First, let's ensure we can create an admin user by inserting into auth.users
-- We'll use a known UUID for the admin user
DO $$
DECLARE
  admin_user_id uuid := gen_random_uuid();
BEGIN
  -- Insert admin email into a temporary tracking table if it doesn't exist
  -- This will help us assign admin role automatically on signup
  
  -- Create a function to auto-assign admin role to specific email
  CREATE OR REPLACE FUNCTION public.assign_admin_role_on_signup()
  RETURNS TRIGGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
  AS $func$
  BEGIN
    -- Check if the user email matches the admin email
    IF NEW.email = 'admin@alpharobotics.club' THEN
      -- Assign admin role
      INSERT INTO public.user_roles (user_id, role, assigned_by)
      VALUES (NEW.id, 'admin'::app_role, NEW.id)
      ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
    RETURN NEW;
  END;
  $func$;

  -- Create trigger to assign admin role on profile creation
  DROP TRIGGER IF EXISTS on_admin_profile_created ON public.profiles;
  CREATE TRIGGER on_admin_profile_created
    AFTER INSERT ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.assign_admin_role_on_signup();
END $$;