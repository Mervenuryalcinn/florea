-- Server-side checkout. Prices come only from public.products; the browser
-- sends what to buy, never what it costs. Mirrors src/lib/catalog/pricing.ts.
create or replace function public.place_order(
  p_items jsonb,
  p_address jsonb,
  p_gift_note text default null,
  p_card_message text default null
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_order uuid;
  v_number text;
  v_item jsonb;
  v_stem jsonb;
  v_type text;
  v_qty int;
  v_size int;
  v_count int;
  v_total_stems int;
  v_price int;
  v_name text;
  v_line int;
  v_wrap int;
  v_sub int := 0;
  v_ship int;
  v_options jsonb;
  v_stems jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'invalid_items';
  end if;
  if coalesce(trim(p_address->>'fullName'), '') = '' or coalesce(trim(p_address->>'phone'), '') = ''
     or coalesce(trim(p_address->>'line1'), '') = '' or coalesce(trim(p_address->>'district'), '') = ''
     or coalesce(trim(p_address->>'city'), '') = '' then
    raise exception 'invalid_address';
  end if;

  v_number := 'FL-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));

  insert into public.orders (user_id, number, shipping_address, gift_note, card_message)
  values (
    v_uid,
    v_number,
    jsonb_build_object(
      'fullName', left(p_address->>'fullName', 120), 'phone', left(p_address->>'phone', 40),
      'line1', left(p_address->>'line1', 200), 'line2', left(coalesce(p_address->>'line2', ''), 200),
      'district', left(p_address->>'district', 80), 'city', left(p_address->>'city', 80),
      'postalCode', left(coalesce(p_address->>'postalCode', ''), 12)
    ),
    left(p_gift_note, 500),
    left(p_card_message, 300)
  )
  returning id into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_type := v_item->>'type';
    v_qty := least(20, greatest(1, coalesce((v_item->>'quantity')::int, 1)));

    if v_type = 'stem' or v_type = 'bouquet' then
      select price_minor, name into v_price, v_name
      from public.products where slug = v_item->>'slug' and active and kind = 'stem';
      if v_price is null then raise exception 'unknown_product'; end if;
      if v_type = 'stem' then
        v_line := v_price;
        v_options := jsonb_build_object('type', 'stem', 'color', left(v_item->>'color', 40));
      else
        v_size := (v_item->>'size')::int;
        if v_size not in (5, 9, 15) then raise exception 'invalid_size'; end if;
        v_line := round(v_price * v_size * 92 / 100.0)::int + 12000;
        v_name := v_name || ' · bouquet of ' || v_size;
        v_options := jsonb_build_object('type', 'bouquet', 'color', left(v_item->>'color', 40), 'size', v_size);
      end if;

    elsif v_type = 'arrangement' then
      select price_minor, name into v_price, v_name
      from public.products where slug = v_item->>'slug' and active and kind = 'arrangement';
      if v_price is null then raise exception 'unknown_product'; end if;
      v_line := v_price;
      v_options := jsonb_build_object('type', 'arrangement');

    elsif v_type = 'custom' then
      if jsonb_typeof(v_item->'stems') <> 'array' or jsonb_array_length(v_item->'stems') > 40 then
        raise exception 'invalid_custom';
      end if;
      v_line := 0;
      v_total_stems := 0;
      v_stems := '[]'::jsonb;
      for v_stem in select * from jsonb_array_elements(v_item->'stems') loop
        v_count := (v_stem->>'count')::int;
        if v_count is null or v_count < 1 or v_count > 25 then raise exception 'invalid_custom'; end if;
        select price_minor into v_price from public.products
        where slug = v_stem->>'slug' and active and kind = 'stem';
        if v_price is null then raise exception 'unknown_product'; end if;
        v_line := v_line + v_price * v_count;
        v_total_stems := v_total_stems + v_count;
        v_stems := v_stems || jsonb_build_array(jsonb_build_object(
          'slug', v_stem->>'slug', 'color', left(v_stem->>'color', 40), 'count', v_count));
      end loop;
      if v_total_stems < 3 or v_total_stems > 40 then raise exception 'invalid_custom'; end if;
      v_wrap := case v_item->>'wrapping'
        when 'kraft' then 9000 when 'silk' then 18000 when 'velvet-box' then 35000 else null end;
      if v_wrap is null then raise exception 'invalid_wrapping'; end if;
      if coalesce(v_item->>'ribbon', '') not in ('champagne', 'ivory', 'burgundy', 'forest', 'blush') then
        raise exception 'invalid_ribbon';
      end if;
      v_line := v_line + v_wrap;
      v_name := 'Custom bouquet · ' || v_total_stems || ' stems';
      v_options := jsonb_build_object('type', 'custom', 'stems', v_stems,
        'wrapping', v_item->>'wrapping', 'ribbon', v_item->>'ribbon');
    else
      raise exception 'invalid_item_type';
    end if;

    insert into public.order_items (order_id, product_slug, name, options, unit_price_minor, quantity)
    values (v_order, case when v_type = 'custom' then null else v_item->>'slug' end, v_name, v_options, v_line, v_qty);
    v_sub := v_sub + v_line * v_qty;
  end loop;

  v_ship := case when v_sub >= 150000 then 0 else 8900 end;
  update public.orders set subtotal_minor = v_sub, shipping_minor = v_ship, total_minor = v_sub + v_ship
  where id = v_order;
  return v_order;
end;
$$;

revoke all on function public.place_order(jsonb, jsonb, text, text) from public, anon;
grant execute on function public.place_order(jsonb, jsonb, text, text) to authenticated;
