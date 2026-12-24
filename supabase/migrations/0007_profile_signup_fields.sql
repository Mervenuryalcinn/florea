-- Store the language and marketing choice given at sign-up on the new profile.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, marketing_consent, locale)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce((new.raw_user_meta_data->>'marketing_consent')::boolean, false),
    case when new.raw_user_meta_data->>'locale' in ('en', 'tr') then new.raw_user_meta_data->>'locale' else 'en' end
  );
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
