begin;
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('f4000000-0000-4000-8000-000000000001', 'profile-one@example.invalid', now(), '{"display_name":"Test Member","age_range":"25-34"}'),
  ('f4000000-0000-4000-8000-000000000002', 'profile-two@example.invalid', now(), '{}');
select set_config('request.jwt.claim.sub', (select id::text from public.gc_admins limit 1), true);
set local role authenticated;
do $$
declare
  owner_id uuid := auth.uid();
  member_id constant uuid := 'f4000000-0000-4000-8000-000000000001';
  other_id constant uuid := 'f4000000-0000-4000-8000-000000000002';
begin
  perform set_config('request.jwt.claim.sub', member_id::text, true);
  perform public.gc_enroll();
  perform public.gc_seed_profile();
  if not exists (select 1 from public.gc_profiles where id = member_id
    and display_name = 'Test Member' and age_range = '25-34' and time_zone = 'device')
    then raise exception 'Registration did not initialize the profile'; end if;
  perform public.gc_save_profile('Updated Member', null, 'Africa/Lagos', 'Daily', 'Rainy day');
  perform public.gc_seed_profile();
  if not exists (select 1 from public.gc_profiles where id = member_id and display_name = 'Updated Member'
    and age_range is null and time_zone = 'Africa/Lagos'
    and checking_nickname = 'Daily' and savings_nickname = 'Rainy day')
    then raise exception 'Profile updates were not retained'; end if;
  perform set_config('request.jwt.claim.sub', other_id::text, true);
  if exists (select 1 from public.gc_profiles where id = member_id)
    then raise exception 'Another customer can read this profile'; end if;
  perform set_config('request.jwt.claim.sub', owner_id::text, true);
  if exists (select 1 from public.gc_profiles where id = member_id)
    then raise exception 'A banking administrator can read this profile'; end if;
end;
$$;
select 'Profile initialization, updates, and isolation passed' as result;
rollback;
