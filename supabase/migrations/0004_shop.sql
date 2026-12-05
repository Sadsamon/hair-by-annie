-- 0004_shop.sql
-- Online shop: products managed by Annie, and order requests from customers.
-- Customers pay and collect at the salon, so an order here is a request that Annie confirms.
-- All tables are closed to the public (Row Level Security on, no policy); only the website
-- server (secret key) reads and writes them, and creating an order goes through create_order().

create type public.product_availability as enum ('available', 'on_order', 'sold_out');
create type public.order_status as enum ('pending', 'confirmed', 'ready', 'collected', 'cancelled');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  active boolean not null default true,
  sort_order integer not null default 0,
  category text check (category is null or char_length(category) <= 60),
  name_fr text not null check (char_length(btrim(name_fr)) between 2 and 120),
  name_en text check (name_en is null or char_length(name_en) <= 120),
  description_fr text check (description_fr is null or char_length(description_fr) <= 2000),
  description_en text check (description_en is null or char_length(description_en) <= 2000),
  price_xaf integer check (price_xaf is null or (price_xaf >= 0 and price_xaf <= 100000000)),
  availability public.product_availability not null default 'available',
  image_path text
);
create index products_listing_idx on public.products (active, sort_order, created_at desc);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^HBO-[A-HJ-NP-Z2-9]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status public.order_status not null default 'pending',
  full_name text not null check (char_length(btrim(full_name)) between 2 and 100),
  phone text not null check (char_length(phone) between 6 and 30),
  phone_digits text not null check (char_length(phone_digits) between 6 and 20),
  email text check (email is null or (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  language text not null check (language in ('fr', 'en')),
  note text check (note is null or char_length(note) <= 500),
  total_xaf integer check (total_xaf is null or total_xaf >= 0),
  admin_note text check (admin_note is null or char_length(admin_note) <= 1000)
);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_phone_created_idx on public.orders (right(phone_digits, 8), created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price_xaf integer check (unit_price_xaf is null or unit_price_xaf >= 0),
  quantity integer not null check (quantity between 1 and 20)
);
create index order_items_order_idx on public.order_items (order_id);

create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.products, public.orders, public.order_items from anon, authenticated;

-- Creates an order request. Prices and names are read from the products table here,
-- never trusted from the browser. p_items looks like [{"id": "<product id>", "quantity": 2}].
create function public.create_order(
  p_reference text,
  p_full_name text,
  p_phone text,
  p_email text,
  p_language text,
  p_note text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_order uuid;
  v_total integer := 0;
  v_all_priced boolean := true;
  v_line record;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 20 then
    raise exception 'invalid_items';
  end if;

  if (select count(*) from public.orders
        where right(phone_digits, 8) = right(v_digits, 8) and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'rate_limited';
  end if;
  if (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'rate_limited';
  end if;

  -- Same product listed twice: add the quantities together.
  create temp table _lines on commit drop as
    select (i->>'id')::uuid as product_id, sum(least(greatest((i->>'quantity')::int, 1), 20))::int as quantity
    from jsonb_array_elements(p_items) i
    group by 1;

  if exists (select 1 from _lines where quantity > 20) then
    raise exception 'invalid_items';
  end if;
  if exists (
    select 1 from _lines l
    left join public.products p on p.id = l.product_id
    where p.id is null or p.active is not true or p.availability = 'sold_out'
  ) then
    raise exception 'unavailable_product';
  end if;

  insert into public.orders (reference, full_name, phone, phone_digits, email, language, note)
  values (p_reference, btrim(p_full_name), btrim(p_phone), v_digits,
          nullif(btrim(coalesce(p_email, '')), ''), p_language, nullif(btrim(coalesce(p_note, '')), ''))
  returning id into v_order;

  for v_line in
    select l.product_id, l.quantity, p.price_xaf,
           case when p_language = 'en' and p.name_en is not null and btrim(p.name_en) <> '' then p.name_en else p.name_fr end as name
    from _lines l join public.products p on p.id = l.product_id
  loop
    insert into public.order_items (order_id, product_id, product_name, unit_price_xaf, quantity)
    values (v_order, v_line.product_id, v_line.name, v_line.price_xaf, v_line.quantity);
    if v_line.price_xaf is null then
      v_all_priced := false;
    else
      v_total := v_total + v_line.price_xaf * v_line.quantity;
    end if;
  end loop;

  update public.orders set total_xaf = case when v_all_priced then v_total else null end where id = v_order;

  return jsonb_build_object('id', v_order, 'total_xaf', case when v_all_priced then v_total else null end);
end;
$$;

revoke all on function public.create_order(text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_order(text, text, text, text, text, text, jsonb) to service_role;
