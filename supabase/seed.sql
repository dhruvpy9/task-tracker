-- =============================================================================
-- Team profiles — idempotent, safe to re-run. No sample data.
--
-- A row in public.profiles is what grants a user access through RLS.
--
-- 1. Create the users first: Supabase Dashboard → Authentication → Users →
--    "Add user" (email + password, auto-confirm).
-- 2. Run this file in the SQL editor. Emails with no matching auth user are
--    skipped; existing profiles are left untouched.
-- =============================================================================

insert into public.profiles (id, name, avatar_initials, color)
select u.id, v.name, v.initials, v.color
from (values
  ('heisdhruv7@gmail.com',    'Dhruv',     'DK', '#2563EB'),
  ('jadengomindes@gmail.com', 'Jaden Sir', 'JD', '#059669')
) as v(email, name, initials, color)
join auth.users u on lower(u.email) = lower(v.email)
on conflict (id) do nothing;
