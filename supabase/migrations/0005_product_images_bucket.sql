-- 0005_product_images_bucket.sql
-- Public storage for product photos (they are shown on the website, so anyone may view them).
-- Nobody but the website server (secret key) may add, change or delete files.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
