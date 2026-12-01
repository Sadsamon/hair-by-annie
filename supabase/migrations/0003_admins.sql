-- 0003_admins.sql
-- Who may use the admin area. The website's server checks this table after every login.
-- The table is closed to the public: no policy exists, and only the server (secret key) can read it.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- After creating Annie's login in Authentication > Users, run (with her real email):
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'annienodjitoloum4@gmail.com';
