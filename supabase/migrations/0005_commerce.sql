-- FLORÉA — roles, stock, coupons, loyalty, reviews, gift calendar, shipping, payments.
create extension if not exists pgcrypto with schema extensions;

-- ───────── Roles & profile fields ─────────
alter table public.profiles
  add column if not exists role text not null default 'customer' check (role in ('customer', 'admin')),
  add column if not exists birthday date,
  add column if not exists birthday_rewarded_year int,
  add column if not exists locale text not null default 'en' check (locale in ('en', 'tr'));

-- Customers may edit only these columns of their own profile (never their role).
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, default_address, marketing_consent, birthday, locale, updated_at) on public.profiles to authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create policy "profiles: admin read" on public.profiles for select to authenticated using (public.is_admin());

-- ───────── Products: stock + admin edits ─────────
alter table public.products add column if not exists stock integer check (stock is null or stock >= 0);
comment on column public.products.stock is 'NULL = made to order (no limit)';
revoke update on public.products from anon, authenticated;
grant update (price_minor, stock, active, updated_at) on public.products to authenticated;
create policy "products: admin update" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ───────── Orders: email, discounts, payment, shipping ─────────
alter table public.orders
  add column if not exists email text,
  add column if not exists locale text not null default 'en',
  add column if not exists coupon_code text,
  add column if not exists discount_minor integer not null default 0,
  add column if not exists points_redeemed integer not null default 0,
  add column if not exists points_discount_minor integer not null default 0,
  add column if not exists points_earned integer not null default 0,
  add column if not exists payment_provider text,
  add column if not exists payment_reference text,
  add column if not exists paid_at timestamptz,
  add column if not exists carrier text,
  add column if not exists tracking_number text,
  add column if not exists tracking_url text,
  add column if not exists shipped_at timestamptz;
create policy "orders: admin read" on public.orders for select to authenticated using (public.is_admin());
create policy "order_items: admin read" on public.order_items for select to authenticated using (public.is_admin());
create index if not exists orders_status_idx on public.orders (status, created_at desc);

-- Admin read access to inboxes
create policy "contact: admin read" on public.contact_messages for select to authenticated using (public.is_admin());
create policy "subscription requests: admin read" on public.subscription_requests for select to authenticated using (public.is_admin());
create policy "newsletter: admin read" on public.newsletter_subscribers for select to authenticated using (public.is_admin());

-- ───────── Coupons ─────────
create table if not exists public.coupons (
  code text primary key check (code = upper(code) and char_length(code) between 3 and 30),
  kind text not null check (kind in ('percent', 'fixed', 'free_shipping')),
  value integer not null default 0 check (value >= 0),
  min_order_minor integer not null default 0 check (min_order_minor >= 0),
  max_uses integer check (max_uses is null or max_uses > 0),
  uses integer not null default 0,
  first_order_only boolean not null default false,
  starts_at timestamptz,
  expires_at timestamptz,
  active boolean not null default true,
  description text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or value between 1 and 90)
);
alter table public.coupons enable row level security;
create policy "coupons: admin all" on public.coupons for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.coupon_redemptions (
  order_id uuid primary key references public.orders(id) on delete cascade,
  code text not null references public.coupons(code) on update cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.coupon_redemptions enable row level security;
create policy "redemptions: admin read" on public.coupon_redemptions for select to authenticated using (public.is_admin());

insert into public.coupons (code, kind, value, min_order_minor, first_order_only, description, is_demo) values
  ('WELCOME10', 'percent', 10, 0, true, '10% off your first order', true),
  ('FREESHIP', 'free_shipping', 0, 75000, false, 'Free delivery on orders over ₺750', true)
on conflict (code) do nothing;

-- ───────── Loyalty ─────────
-- 1 point per ₺1 paid. 100 points = ₺5 off. Tiers by lifetime points: Silver 1,000 · Gold 2,500 · Platinum 5,000.
create table if not exists public.loyalty_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  points integer not null,
  reason text not null check (reason in ('order_paid', 'order_cancelled', 'redeemed', 'redeem_refund', 'birthday', 'admin')),
  note text,
  created_at timestamptz not null default now(),
  unique (order_id, reason)
);
create index if not exists loyalty_user_idx on public.loyalty_transactions (user_id, created_at desc);
alter table public.loyalty_transactions enable row level security;
create policy "loyalty: read own" on public.loyalty_transactions for select to authenticated using ((select auth.uid()) = user_id);
create policy "loyalty: admin read" on public.loyalty_transactions for select to authenticated using (public.is_admin());

create or replace function public.my_loyalty() returns json
language sql stable security invoker set search_path = '' as $$
  with t as (
    select coalesce(sum(points), 0)::int as balance,
           coalesce(sum(points) filter (where reason in ('order_paid', 'birthday', 'admin') and points > 0), 0)::int
             - coalesce(-sum(points) filter (where reason = 'order_cancelled'), 0)::int as lifetime
    from public.loyalty_transactions where user_id = (select auth.uid())
  )
  select json_build_object(
    'balance', balance,
    'lifetime', lifetime,
    'tier', case when lifetime >= 5000 then 'platinum' when lifetime >= 2500 then 'gold' when lifetime >= 1000 then 'silver' else 'bronze' end,
    'next', case when lifetime >= 5000 then null when lifetime >= 2500 then 5000 when lifetime >= 1000 then 2500 else 1000 end
  ) from t;
$$;
grant execute on function public.my_loyalty() to authenticated;

-- ───────── Reviews ─────────
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null references public.products(slug) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text check (char_length(title) <= 120),
  body text not null check (char_length(body) between 10 and 2000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (user_id, product_slug)
);
create index if not exists reviews_product_idx on public.reviews (product_slug, status, created_at desc);
alter table public.reviews enable row level security;
create policy "reviews: public read approved" on public.reviews for select to anon, authenticated using (status = 'approved');
create policy "reviews: read own" on public.reviews for select to authenticated using ((select auth.uid()) = user_id);
create policy "reviews: admin read" on public.reviews for select to authenticated using (public.is_admin());

-- ───────── Gift calendar ─────────
create table if not exists public.gift_dates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  person text check (char_length(person) <= 80),
  month integer not null check (month between 1 and 12),
  day integer not null check (day between 1 and 31),
  remind_days integer not null default 7 check (remind_days in (1, 3, 7, 14)),
  last_reminded_year integer,
  created_at timestamptz not null default now()
);
create index if not exists gift_dates_user_idx on public.gift_dates (user_id);
alter table public.gift_dates enable row level security;
create policy "gift dates: read own" on public.gift_dates for select to authenticated using ((select auth.uid()) = user_id);
create policy "gift dates: add own" on public.gift_dates for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "gift dates: update own" on public.gift_dates for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "gift dates: delete own" on public.gift_dates for delete to authenticated using ((select auth.uid()) = user_id);

-- ───────── Server secrets (hashed; values live only in Vercel env vars) ─────────
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table if not exists private.app_secrets (name text primary key, hash text not null);

create or replace function private.check_secret(p_name text, p_secret text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.app_secrets
    where name = p_name and hash = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')
  );
$$;
revoke all on function private.check_secret(text, text) from public, anon, authenticated;
