# Booking setup (Hair by Annie)

## Environment variables (set in Vercel: Project, Settings, Environment Variables)

| Name | What it is | Secret? |
| --- | --- | --- |
| SUPABASE_URL | The project address from Supabase (starts with https:// and ends with .supabase.co) | No |
| SUPABASE_SECRET_KEY | The Supabase secret key (starts with sb_secret_), from Settings > API Keys. Full access: never put it in code or share it | YES |
| SUPABASE_PUBLISHABLE_KEY | The Supabase publishable key (starts with sb_publishable_), used for Annie's admin login | No |
| RESEND_API_KEY | API key created in Resend (starts with re_) | YES |
| NOTIFY_EMAIL | Where new-request alerts go. Must be the email the Resend account was created with | No |
| NEXT_PUBLIC_SITE_URL | The public address of the site (used in alert emails and page metadata) | No |

Optional: RESEND_FROM (default "Hair by Annie <onboarding@resend.dev>").

## Database
Run the files in supabase/migrations in order (0001, then 0002) in the Supabase SQL Editor.

## How a request flows
1. The form posts to /api/bookings. The server validates everything again, saves the request
   as "pending", stores the optional photo privately, and emails Annie.
2. The customer tracks it at /booking-status with the reference code and phone number.
3. A request is not confirmed until Annie approves it (admin dashboard: next phase).

## Admin area (/admin)
1. Run supabase/migrations/0003_admins.sql in the Supabase SQL Editor.
2. Supabase, Authentication, Users, Add user: create Annie's login (tick "Auto Confirm User").
3. SQL Editor: insert her into the admins table:
   insert into public.admins (user_id) select id from auth.users where email = 'annienodjitoloum4@gmail.com';
4. Add SUPABASE_PUBLISHABLE_KEY in Vercel and redeploy.
Only people listed in the admins table can enter, even if they have a valid account.

## Shop
1. Run supabase/migrations/0004_shop.sql, then 0005_product_images_bucket.sql, in the Supabase SQL Editor.
2. No new environment variables: the shop uses the same Supabase and Resend settings.
3. Annie adds products in /admin (Produits). The shop page stays empty until a product is visible.
4. Orders are requests for pickup at the salon. Annie sees them in /admin (Commandes) and gets an email.
