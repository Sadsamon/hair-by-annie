-- 0001_bookings.sql
-- Appointment requests for Hair by Annie.
-- Customers never read or write this table directly. The website's server calls the
-- two functions at the bottom using the secret key, after validating the request.
-- Row Level Security is switched on and no public policy exists, so the table is closed
-- to everyone except the server (and, in a later step, Annie's admin login).

create type public.booking_status as enum (
  'pending',
  'approved',
  'declined',
  'alternative_proposed',
  'cancelled'
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^HBA-[A-HJ-NP-Z2-9]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status public.booking_status not null default 'pending',

  full_name text not null check (char_length(btrim(full_name)) between 2 and 100),
  phone text not null check (char_length(phone) between 6 and 30),
  phone_digits text not null check (char_length(phone_digits) between 6 and 20),
  email text check (email is null or (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  language text not null check (language in ('fr', 'en')),

  service text not null check (service in ('braids', 'knotless', 'cornrows', 'twists', 'natural', 'other')),
  hairstyle text check (hairstyle is null or char_length(hairstyle) <= 200),
  preferences text check (preferences is null or char_length(preferences) <= 500),
  preferred_date date not null,
  preferred_time text not null check (preferred_time in ('morning', 'afternoon', 'evening', 'flexible')),
  notes text check (notes is null or char_length(notes) <= 1000),
  reference_photo_path text,

  admin_note text check (admin_note is null or char_length(admin_note) <= 1000),
  proposed_date date,
  proposed_time text check (proposed_time is null or proposed_time in ('morning', 'afternoon', 'evening', 'flexible')),
  quote_note text check (quote_note is null or char_length(quote_note) <= 1000)
);

create index bookings_status_created_idx on public.bookings (status, created_at desc);
create index bookings_phone_created_idx on public.bookings (right(phone_digits, 8), created_at desc);

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;

-- Creates a request. Called by the website server only.
create function public.create_booking(
  p_reference text,
  p_full_name text,
  p_phone text,
  p_email text,
  p_language text,
  p_service text,
  p_hairstyle text,
  p_preferences text,
  p_preferred_date date,
  p_preferred_time text,
  p_notes text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_today date := (now() at time zone 'Africa/Ndjamena')::date;
  v_id uuid;
begin
  -- At most 3 requests per phone number per hour, and 60 per hour overall.
  -- The last 8 digits identify a number, so +235 61 47 64 07 and 61 47 64 07 count as the same.
  if (select count(*) from public.bookings
        where right(phone_digits, 8) = right(v_digits, 8) and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'rate_limited';
  end if;
  if (select count(*) from public.bookings where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'rate_limited';
  end if;

  if p_preferred_date < v_today or p_preferred_date > v_today + 366 then
    raise exception 'invalid_date';
  end if;

  insert into public.bookings (
    reference, full_name, phone, phone_digits, email, language, service,
    hairstyle, preferences, preferred_date, preferred_time, notes
  ) values (
    p_reference, btrim(p_full_name), btrim(p_phone), v_digits, nullif(btrim(coalesce(p_email, '')), ''), p_language, p_service,
    nullif(btrim(coalesce(p_hairstyle, '')), ''), nullif(btrim(coalesce(p_preferences, '')), ''),
    p_preferred_date, p_preferred_time, nullif(btrim(coalesce(p_notes, '')), '')
  )
  returning id into v_id;

  return v_id;
end;
$$;

-- Lets a customer see the state of their own request: reference + phone number must match.
-- Returns only what the customer needs, never other customers' data.
create function public.get_booking_status(p_reference text, p_phone text)
returns table (
  reference text,
  status public.booking_status,
  created_at timestamptz,
  service text,
  preferred_date date,
  preferred_time text,
  proposed_date date,
  proposed_time text,
  admin_note text,
  quote_note text
)
language sql
security definer
set search_path = public
stable
as $$
  select b.reference, b.status, b.created_at, b.service, b.preferred_date, b.preferred_time,
         b.proposed_date, b.proposed_time, b.admin_note, b.quote_note
  from public.bookings b
  where b.reference = upper(btrim(p_reference))
    and char_length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) >= 6
    and right(b.phone_digits, 8) = right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 8)
  limit 1;
$$;

revoke all on function public.create_booking(text, text, text, text, text, text, text, text, date, text, text) from public, anon, authenticated;
revoke all on function public.get_booking_status(text, text) from public, anon, authenticated;
grant execute on function public.create_booking(text, text, text, text, text, text, text, text, date, text, text) to service_role;
grant execute on function public.get_booking_status(text, text) to service_role;
