# Booking setup (Hair by Annie)

## Environment variables (set in Vercel: Project, Settings, Environment Variables)

| Name | What it is | Secret? |
| --- | --- | --- |
| SUPABASE_URL | The project address from Supabase (starts with https:// and ends with .supabase.co) | No |
| SUPABASE_SECRET_KEY | The Supabase secret key (starts with sb_secret_), from Settings > API Keys. Full access: never put it in code or share it | YES |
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
