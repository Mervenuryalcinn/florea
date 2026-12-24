-- FLORÉA — checkout, coupons, payments, admin and reminder functions.
-- Prices, discounts and points are always computed here, never in the browser.
-- Mirrors src/lib/catalog/pricing.ts and src/lib/loyalty.ts.

-- ───────── Coupon evaluation (shared) ─────────
create or replace function private.coupon_discount(p_code text, p_user uuid, p_subtotal int, p_exclude uuid)
returns table (code text, discount int, free_shipping boolean, error text)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare c public.coupons;
begin
  select * into c from public.coupons where public.coupons.code = upper(trim(p_code));
  if c.code is null or not c.active then return query select null::text, 0, false, 'invalid'; return; end if;
  if (c.starts_at is not null and now() < c.starts_at) or (c.expires_at is not null and now() > c.expires_at) then
    return query select null::text, 0, false, 'expired'; return;
  end if;
  if c.max_uses is not null and c.uses >= c.max_uses then return query select null::text, 0, false, 'used_up'; return; end if;
  if p_subtotal < c.min_order_minor then return query select null::text, 0, false, 'min_order:' || c.min_order_minor; return; end if;
  if c.first_order_only and exists (
    select 1 from public.orders o where o.user_id = p_user and o.status <> 'cancelled' and o.id is distinct from p_exclude
  ) then return query select null::text, 0, false, 'first_order_only'; return; end if;
  if exists (select 1 from public.coupon_redemptions r join public.orders o on o.id = r.order_id
             where r.code = c.code and r.user_id = p_user and o.status <> 'cancelled' and o.id is distinct from p_exclude) then
    return query select null::text, 0, false, 'already_used'; return;
  end if;
  return query select c.code,
    case c.kind when 'percent' then round(p_subtotal * c.value / 100.0)::int when 'fixed' then least(c.value, p_subtotal) else 0 end,
    c.kind = 'free_shipping', null::text;
end $$;
revoke all on function private.coupon_discount(text, uuid, int, uuid) from public, anon, authenticated;

create or replace function private.coupon_discount(p_code text, p_user uuid, p_subtotal int)
returns table (code text, discount int, free_shipping boolean, error text)
language sql stable security definer set search_path = '' as $$
  select * from private.coupon_discount(p_code, p_user, p_subtotal, null::uuid);
$$;
revoke all on function private.coupon_discount(text, uuid, int) from public, anon, authenticated;

create or replace function public.preview_coupon(p_code text, p_subtotal int) returns json
language plpgsql stable security definer set search_path = '' as $$
declare r record;
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'sign_in'); end if;
  select * into r from private.coupon_discount(p_code, auth.uid(), greatest(0, p_subtotal));
  if r.error is not null then return json_build_object('ok', false, 'error', r.error); end if;
  return json_build_object('ok', true, 'code', r.code, 'discount_minor', r.discount, 'free_shipping', r.free_shipping);
end $$;
revoke all on function public.preview_coupon(text, int) from public, anon;
grant execute on function public.preview_coupon(text, int) to authenticated;

-- ───────── Stock helper ─────────
create or replace function private.take_stock(p_slug text, p_qty int) returns void
language plpgsql security definer set search_path = '' as $$
declare v_stock int;
begin
  select stock into v_stock from public.products where slug = p_slug for update;
  if v_stock is not null then
    if v_stock < p_qty then raise exception 'out_of_stock:%', p_slug; end if;
    update public.products set stock = stock - p_qty, updated_at = now() where slug = p_slug;
  end if;
end $$;
revoke all on function private.take_stock(text, int) from public, anon, authenticated;

-- ───────── Checkout ─────────
drop function if exists public.place_order(jsonb, jsonb, text, text);

create or replace function public.place_order(
  p_items jsonb,
  p_address jsonb,
  p_gift_note text default null,
  p_card_message text default null,
  p_coupon text default null,
  p_points int default 0,
  p_locale text default 'en'
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_email text := auth.jwt() ->> 'email';
  v_order uuid;
  v_number text;
  v_item jsonb; v_stem jsonb;
  v_type text; v_qty int; v_size int; v_count int; v_total_stems int;
  v_price int; v_name text; v_line int; v_wrap int;
  v_sub int := 0; v_ship int; v_discount int := 0; v_free_ship boolean := false;
  v_points int := 0; v_points_value int := 0; v_balance int;
  v_options jsonb; v_stems jsonb; v_coupon record; v_coupon_code text;
begin
  if v_uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'invalid_items';
  end if;
  if coalesce(trim(p_address->>'fullName'), '') = '' or coalesce(trim(p_address->>'phone'), '') = ''
     or coalesce(trim(p_address->>'line1'), '') = '' or coalesce(trim(p_address->>'district'), '') = ''
     or coalesce(trim(p_address->>'city'), '') = '' then
    raise exception 'invalid_address';
  end if;

  v_number := 'FL-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
  insert into public.orders (user_id, number, email, locale, shipping_address, gift_note, card_message)
  values (
    v_uid, v_number, v_email, case when p_locale = 'tr' then 'tr' else 'en' end,
    jsonb_build_object(
      'fullName', left(p_address->>'fullName', 120), 'phone', left(p_address->>'phone', 40),
      'line1', left(p_address->>'line1', 200), 'line2', left(coalesce(p_address->>'line2', ''), 200),
      'district', left(p_address->>'district', 80), 'city', left(p_address->>'city', 80),
      'postalCode', left(coalesce(p_address->>'postalCode', ''), 12)
    ),
    left(p_gift_note, 500), left(p_card_message, 300)
  ) returning id into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_type := v_item->>'type';
    v_qty := least(20, greatest(1, coalesce((v_item->>'quantity')::int, 1)));

    if v_type = 'stem' or v_type = 'bouquet' then
      select price_minor, name into v_price, v_name from public.products
      where slug = v_item->>'slug' and active and kind = 'stem';
      if v_price is null then raise exception 'unknown_product'; end if;
      if v_type = 'stem' then
        v_line := v_price;
        v_options := jsonb_build_object('type', 'stem', 'color', left(v_item->>'color', 40));
        perform private.take_stock(v_item->>'slug', v_qty);
      else
        v_size := (v_item->>'size')::int;
        if v_size not in (5, 9, 15) then raise exception 'invalid_size'; end if;
        v_line := round(v_price * v_size * 92 / 100.0)::int + 12000;
        v_name := v_name || ' · bouquet of ' || v_size;
        v_options := jsonb_build_object('type', 'bouquet', 'color', left(v_item->>'color', 40), 'size', v_size);
        perform private.take_stock(v_item->>'slug', v_size * v_qty);
      end if;

    elsif v_type = 'arrangement' then
      select price_minor, name into v_price, v_name from public.products
      where slug = v_item->>'slug' and active and kind = 'arrangement';
      if v_price is null then raise exception 'unknown_product'; end if;
      v_line := v_price;
      v_options := jsonb_build_object('type', 'arrangement');
      perform private.take_stock(v_item->>'slug', v_qty);

    elsif v_type = 'custom' then
      if jsonb_typeof(v_item->'stems') <> 'array' or jsonb_array_length(v_item->'stems') > 40 then raise exception 'invalid_custom'; end if;
      v_line := 0; v_total_stems := 0; v_stems := '[]'::jsonb;
      for v_stem in select * from jsonb_array_elements(v_item->'stems') loop
        v_count := (v_stem->>'count')::int;
        if v_count is null or v_count < 1 or v_count > 25 then raise exception 'invalid_custom'; end if;
        select price_minor into v_price from public.products where slug = v_stem->>'slug' and active and kind = 'stem';
        if v_price is null then raise exception 'unknown_product'; end if;
        perform private.take_stock(v_stem->>'slug', v_count * v_qty);
        v_line := v_line + v_price * v_count;
        v_total_stems := v_total_stems + v_count;
        v_stems := v_stems || jsonb_build_array(jsonb_build_object('slug', v_stem->>'slug', 'color', left(v_stem->>'color', 40), 'count', v_count));
      end loop;
      if v_total_stems < 3 or v_total_stems > 40 then raise exception 'invalid_custom'; end if;
      v_wrap := case v_item->>'wrapping' when 'kraft' then 9000 when 'silk' then 18000 when 'velvet-box' then 35000 else null end;
      if v_wrap is null then raise exception 'invalid_wrapping'; end if;
      if coalesce(v_item->>'ribbon', '') not in ('champagne', 'ivory', 'burgundy', 'forest', 'blush') then raise exception 'invalid_ribbon'; end if;
      v_line := v_line + v_wrap;
      v_name := 'Custom bouquet · ' || v_total_stems || ' stems';
      v_options := jsonb_build_object('type', 'custom', 'stems', v_stems, 'wrapping', v_item->>'wrapping', 'ribbon', v_item->>'ribbon');
    else
      raise exception 'invalid_item_type';
    end if;

    insert into public.order_items (order_id, product_slug, name, options, unit_price_minor, quantity)
    values (v_order, case when v_type = 'custom' then null else v_item->>'slug' end, v_name, v_options, v_line, v_qty);
    v_sub := v_sub + v_line * v_qty;
  end loop;

  -- Coupon
  if coalesce(trim(p_coupon), '') <> '' then
    select * into v_coupon from private.coupon_discount(p_coupon, v_uid, v_sub, v_order);
    if v_coupon.error is not null then raise exception 'coupon_%', v_coupon.error; end if;
    v_discount := v_coupon.discount;
    v_free_ship := v_coupon.free_shipping;
    v_coupon_code := v_coupon.code;
    insert into public.coupon_redemptions (order_id, code, user_id) values (v_order, v_coupon.code, v_uid);
    update public.coupons set uses = uses + 1 where code = v_coupon.code;
  end if;

  -- Loyalty points: 100 points = ₺5, in steps of 100, at most half of the discounted subtotal.
  v_points := greatest(0, coalesce(p_points, 0));
  if v_points > 0 then
    v_points := (v_points / 100) * 100;
    select coalesce(sum(points), 0) into v_balance from public.loyalty_transactions where user_id = v_uid;
    if v_points > v_balance then raise exception 'not_enough_points'; end if;
    v_points := least(v_points, (((v_sub - v_discount) / 2) / 500) * 100);
    v_points_value := (v_points / 100) * 500;
    if v_points > 0 then
      insert into public.loyalty_transactions (user_id, order_id, points, reason) values (v_uid, v_order, -v_points, 'redeemed');
    end if;
  end if;

  v_ship := case when v_free_ship or (v_sub - v_discount) >= 150000 then 0 else 8900 end;
  update public.orders set
    subtotal_minor = v_sub,
    discount_minor = v_discount,
    coupon_code = v_coupon_code,
    points_redeemed = v_points,
    points_discount_minor = v_points_value,
    shipping_minor = v_ship,
    total_minor = greatest(0, v_sub - v_discount - v_points_value) + v_ship
  where id = v_order;
  return v_order;
end $$;
revoke all on function public.place_order(jsonb, jsonb, text, text, text, int, text) from public, anon;
grant execute on function public.place_order(jsonb, jsonb, text, text, text, int, text) to authenticated;

-- ───────── Status changes with loyalty side effects ─────────
create or replace function private.apply_status(p_order uuid, p_status text) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare o public.orders; v_points int;
begin
  select * into o from public.orders where id = p_order for update;
  if o.id is null then raise exception 'order_not_found'; end if;
  if o.status = p_status then return o; end if;

  if p_status = 'paid' and o.status = 'awaiting_payment' then
    v_points := o.total_minor / 100;  -- 1 point per ₺1
    insert into public.loyalty_transactions (user_id, order_id, points, reason)
    values (o.user_id, o.id, v_points, 'order_paid') on conflict (order_id, reason) do nothing;
    update public.orders set status = 'paid', paid_at = coalesce(paid_at, now()), points_earned = v_points where id = o.id returning * into o;
    return o;
  end if;

  if p_status = 'cancelled' then
    if o.points_redeemed > 0 then
      insert into public.loyalty_transactions (user_id, order_id, points, reason)
      values (o.user_id, o.id, o.points_redeemed, 'redeem_refund') on conflict (order_id, reason) do nothing;
    end if;
    if o.points_earned > 0 then
      insert into public.loyalty_transactions (user_id, order_id, points, reason)
      values (o.user_id, o.id, -o.points_earned, 'order_cancelled') on conflict (order_id, reason) do nothing;
    end if;
  end if;

  update public.orders set
    status = p_status,
    shipped_at = case when p_status = 'shipped' then coalesce(shipped_at, now()) else shipped_at end
  where id = o.id returning * into o;
  return o;
end $$;
revoke all on function private.apply_status(uuid, text) from public, anon, authenticated;

-- Called by the payment callback after it has verified the payment with iyzico.
create or replace function public.confirm_payment(
  p_secret text, p_order uuid, p_provider text, p_reference text, p_paid_minor int
) returns json
language plpgsql security definer set search_path = '' as $$
declare o public.orders;
begin
  if not private.check_secret('payment_confirm', p_secret) then raise exception 'forbidden'; end if;
  select * into o from public.orders where id = p_order;
  if o.id is null then raise exception 'order_not_found'; end if;
  if o.status <> 'awaiting_payment' then
    return json_build_object('ok', true, 'already', true, 'number', o.number, 'email', o.email, 'locale', o.locale);
  end if;
  if p_paid_minor <> o.total_minor then raise exception 'amount_mismatch'; end if;
  update public.orders set payment_provider = left(p_provider, 20), payment_reference = left(p_reference, 80) where id = o.id;
  o := private.apply_status(o.id, 'paid');
  return json_build_object('ok', true, 'already', false, 'number', o.number, 'email', o.email, 'locale', o.locale,
                           'total_minor', o.total_minor, 'points', o.points_earned);
end $$;
revoke all on function public.confirm_payment(text, uuid, text, text, int) from public;
grant execute on function public.confirm_payment(text, uuid, text, text, int) to anon, authenticated;

-- Admin: change status and shipping details.
create or replace function public.admin_update_order(
  p_order uuid, p_status text, p_carrier text default null, p_tracking text default null, p_tracking_url text default null
) returns json
language plpgsql security definer set search_path = '' as $$
declare o public.orders; v_prev text;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_status not in ('awaiting_payment', 'paid', 'in_production', 'shipped', 'delivered', 'cancelled') then raise exception 'invalid_status'; end if;
  if p_tracking_url is not null and p_tracking_url <> '' and p_tracking_url !~ '^https://' then raise exception 'invalid_tracking_url'; end if;
  select status into v_prev from public.orders where id = p_order;
  if v_prev is null then raise exception 'order_not_found'; end if;
  update public.orders set
    carrier = nullif(left(trim(coalesce(p_carrier, '')), 40), ''),
    tracking_number = nullif(left(trim(coalesce(p_tracking, '')), 60), ''),
    tracking_url = nullif(left(trim(coalesce(p_tracking_url, '')), 300), '')
  where id = p_order;
  -- Paying through the panel (e.g. bank transfer) still awards points exactly once.
  if p_status in ('in_production', 'shipped', 'delivered') and v_prev = 'awaiting_payment' then
    perform private.apply_status(p_order, 'paid');
  end if;
  o := private.apply_status(p_order, p_status);
  return json_build_object('number', o.number, 'email', o.email, 'locale', o.locale, 'status', o.status, 'previous', v_prev,
                           'carrier', o.carrier, 'tracking_number', o.tracking_number, 'tracking_url', o.tracking_url);
end $$;
revoke all on function public.admin_update_order(uuid, text, text, text, text) from public, anon;
grant execute on function public.admin_update_order(uuid, text, text, text, text) to authenticated;

-- ───────── Reviews ─────────
create or replace function public.submit_review(p_slug text, p_rating int, p_title text, p_body text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_id uuid; v_name text;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not exists (
    select 1 from public.orders o join public.order_items i on i.order_id = o.id
    where o.user_id = v_uid and o.status in ('paid', 'in_production', 'shipped', 'delivered')
      and (i.product_slug = p_slug or exists (select 1 from jsonb_array_elements(coalesce(i.options->'stems', '[]'::jsonb)) s where s->>'slug' = p_slug))
  ) then raise exception 'not_eligible'; end if;
  if exists (select 1 from public.reviews where user_id = v_uid and product_slug = p_slug) then raise exception 'already_reviewed'; end if;
  select coalesce(nullif(split_part(trim(full_name), ' ', 1), ''), 'Customer')
         || coalesce(' ' || nullif(left(split_part(trim(full_name), ' ', 2), 1), '') || '.', '')
    into v_name from public.profiles where id = v_uid;
  insert into public.reviews (product_slug, user_id, display_name, rating, title, body)
  values (p_slug, v_uid, coalesce(v_name, 'Customer'), p_rating, nullif(left(trim(coalesce(p_title, '')), 120), ''), trim(p_body))
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.submit_review(text, int, text, text) from public, anon;
grant execute on function public.submit_review(text, int, text, text) to authenticated;

create or replace function public.can_review(p_slug text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then return 'sign_in'; end if;
  if exists (select 1 from public.reviews where user_id = v_uid and product_slug = p_slug) then return 'reviewed'; end if;
  if exists (
    select 1 from public.orders o join public.order_items i on i.order_id = o.id
    where o.user_id = v_uid and o.status in ('paid', 'in_production', 'shipped', 'delivered')
      and (i.product_slug = p_slug or exists (select 1 from jsonb_array_elements(coalesce(i.options->'stems', '[]'::jsonb)) s where s->>'slug' = p_slug))
  ) then return 'eligible'; end if;
  return 'not_purchased';
end $$;
revoke all on function public.can_review(text) from public, anon;
grant execute on function public.can_review(text) to authenticated;

create or replace function public.admin_set_review_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_status not in ('pending', 'approved', 'rejected') then raise exception 'invalid_status'; end if;
  update public.reviews set status = p_status where id = p_id;
end $$;
revoke all on function public.admin_set_review_status(uuid, text) from public, anon;
grant execute on function public.admin_set_review_status(uuid, text) to authenticated;

create or replace function public.review_stats() returns table (product_slug text, average numeric, count int)
language sql stable security definer set search_path = '' as $$
  select product_slug, round(avg(rating)::numeric, 1), count(*)::int from public.reviews where status = 'approved' group by product_slug;
$$;
grant execute on function public.review_stats() to anon, authenticated;

-- ───────── Daily reminders (gift calendar + birthday points) ─────────
create or replace function public.due_reminders(p_secret text)
returns table (email text, full_name text, locale text, kind text, label text, person text, month int, day int, days_left int)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare r record; v_date date; v_today date := (now() at time zone 'Europe/Istanbul')::date;
begin
  if not private.check_secret('cron', p_secret) then raise exception 'forbidden'; end if;

  for r in select g.*, u.email as u_email, p.full_name as p_name, p.locale as p_locale
           from public.gift_dates g join auth.users u on u.id = g.user_id left join public.profiles p on p.id = g.user_id loop
    v_date := make_date(extract(year from v_today)::int, r.month,
                        least(r.day, extract(day from (make_date(extract(year from v_today)::int, r.month, 1) + interval '1 month - 1 day'))::int));
    if v_date < v_today then
      v_date := make_date(extract(year from v_today)::int + 1, r.month,
                          least(r.day, extract(day from (make_date(extract(year from v_today)::int + 1, r.month, 1) + interval '1 month - 1 day'))::int));
    end if;
    if v_date - v_today = r.remind_days and coalesce(r.last_reminded_year, 0) <> extract(year from v_date)::int then
      update public.gift_dates set last_reminded_year = extract(year from v_date)::int where id = r.id;
      email := r.u_email; full_name := r.p_name; locale := coalesce(r.p_locale, 'en'); kind := 'gift';
      label := r.label; person := r.person; month := r.month; day := r.day; days_left := r.remind_days;
      return next;
    end if;
  end loop;

  for r in select p.id, p.full_name as p_name, p.locale as p_locale, u.email as u_email, p.birthday
           from public.profiles p join auth.users u on u.id = p.id
           where p.birthday is not null
             and extract(month from p.birthday) = extract(month from v_today)
             and extract(day from p.birthday) = extract(day from v_today)
             and coalesce(p.birthday_rewarded_year, 0) <> extract(year from v_today)::int loop
    insert into public.loyalty_transactions (user_id, points, reason, note) values (r.id, 200, 'birthday', extract(year from v_today)::text);
    update public.profiles set birthday_rewarded_year = extract(year from v_today)::int where id = r.id;
    email := r.u_email; full_name := r.p_name; locale := coalesce(r.p_locale, 'en'); kind := 'birthday';
    label := null; person := null; month := null; day := null; days_left := 0;
    return next;
  end loop;
end $$;
revoke all on function public.due_reminders(text) from public;
grant execute on function public.due_reminders(text) to anon, authenticated;
