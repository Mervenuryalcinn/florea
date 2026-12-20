-- FLORÉA — initial schema (applied to the Supabase project "florea").
-- ───────── Profiles ─────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  default_address jsonb,
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles: read own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── Catalog prices (source of truth for checkout) ─────────
create table public.products (
  slug text primary key,
  name text not null,
  material text not null,
  kind text not null check (kind in ('stem', 'arrangement')),
  price_minor integer not null check (price_minor > 0),
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "products: public read" on public.products for select to anon, authenticated using (true);

-- ───────── Orders ─────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment', 'paid', 'in_production', 'shipped', 'delivered', 'cancelled')),
  subtotal_minor integer not null default 0,
  shipping_minor integer not null default 0,
  total_minor integer not null default 0,
  currency text not null default 'TRY',
  shipping_address jsonb not null,
  gift_note text,
  card_message text,
  created_at timestamptz not null default now()
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);
alter table public.orders enable row level security;
create policy "orders: read own" on public.orders for select to authenticated using ((select auth.uid()) = user_id);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_slug text,
  name text not null,
  options jsonb not null default '{}'::jsonb,
  unit_price_minor integer not null,
  quantity integer not null check (quantity between 1 and 20)
);
create index order_items_order_idx on public.order_items (order_id);
alter table public.order_items enable row level security;
create policy "order_items: read own" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));

-- ───────── Wishlist ─────────
create table public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_slug)
);
alter table public.wishlist_items enable row level security;
create policy "wishlist: read own" on public.wishlist_items for select to authenticated using ((select auth.uid()) = user_id);
create policy "wishlist: add own" on public.wishlist_items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "wishlist: remove own" on public.wishlist_items for delete to authenticated using ((select auth.uid()) = user_id);

-- ───────── Write-only inboxes ─────────
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 254 and email like '%_@_%'),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
create policy "newsletter: anyone can subscribe" on public.newsletter_subscribers for insert to anon, authenticated with check (true);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 254),
  topic text not null check (char_length(topic) <= 60),
  message text not null check (char_length(message) between 10 and 4000),
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy "contact: anyone can write" on public.contact_messages for insert to anon, authenticated with check (true);

create table public.subscription_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null check (char_length(email) <= 254),
  frequency text not null check (frequency in ('weekly', 'biweekly', 'monthly', 'quarterly')),
  material text not null check (char_length(material) <= 40),
  palette text check (char_length(palette) <= 60),
  size text not null check (size in ('petite', 'classic', 'grand')),
  created_at timestamptz not null default now()
);
alter table public.subscription_requests enable row level security;
create policy "subscription requests: anyone can write" on public.subscription_requests for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

-- ───────── AI preview usage (cost control) ─────────
create table public.ai_preview_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index ai_preview_usage_user_idx on public.ai_preview_usage (user_id, created_at desc);
alter table public.ai_preview_usage enable row level security;
create policy "ai usage: read own" on public.ai_preview_usage for select to authenticated using ((select auth.uid()) = user_id);
create policy "ai usage: add own" on public.ai_preview_usage for insert to authenticated with check ((select auth.uid()) = user_id);
