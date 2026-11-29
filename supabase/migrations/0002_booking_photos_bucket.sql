-- 0002_booking_photos_bucket.sql
-- Private storage for the optional reference photo a customer attaches to a request.
-- No public policy is created, so only the website server (secret key) can add files,
-- and only Annie's admin area can view them through short-lived links.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('booking-photos', 'booking-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
