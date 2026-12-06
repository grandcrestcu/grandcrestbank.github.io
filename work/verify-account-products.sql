begin;

insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('f2000000-0000-4000-8000-000000000001', 'checking-test@example.invalid', now(), '{"profile_type":"personal"}'),
  ('f2000000-0000-4000-8000-000000000002', 'savings-test@example.invalid', now(), '{"profile_type":"business","business_name":"Example Workshop"}');

select set_config('request.jwt.claim.sub', (select id::text from public.gc_admins limit 1), true);
set local role authenticated;

do $$
declare
  administrator uuid := auth.uid();
  personal_id constant uuid := 'f2000000-0000-4000-8000-000000000001';
  business_id constant uuid := 'f2000000-0000-4000-8000-000000000002';
  outside_transfer uuid := gen_random_uuid();
  own_transfer uuid := gen_random_uuid();
  personal public.gc_accounts%rowtype;
  business public.gc_accounts%rowtype;
begin
  perform set_config('request.jwt.claim.sub', personal_id::text, true);
  perform public.gc_enroll();
  perform set_config('request.jwt.claim.sub', business_id::text, true);
  perform public.gc_enroll();
  perform set_config('request.jwt.claim.sub', administrator::text, true);
  select * into personal from public.gc_accounts where id = personal_id;
  select * into business from public.gc_accounts where id = business_id;
  if personal.profile_type <> 'personal' or business.profile_type <> 'business'
    or business.business_name <> 'Example Workshop'
    or personal.account_number is null or personal.savings_number is null
    or business.account_number is null or business.savings_number is null
    or personal.account_number = personal.savings_number or business.account_number = business.savings_number
    then raise exception 'Account enrollment failed'; end if;
  perform public.gc_adjust_by_number(business.savings_number, 2500, 'Fixture credit', gen_random_uuid());
  perform set_config('request.jwt.claim.sub', business_id::text, true);
  perform public.gc_request_product(personal.savings_number, 'savings', 1000, outside_transfer);
  perform public.gc_request_product(business.account_number, 'savings', 500, own_transfer);
  perform set_config('request.jwt.claim.sub', administrator::text, true);
  perform public.gc_review(outside_transfer, true);
  perform public.gc_review(own_transfer, true);
  if not exists (select 1 from public.gc_accounts where id = business_id and balance = 500 and savings_balance = 1000)
    or not exists (select 1 from public.gc_accounts where id = personal_id and balance = 0 and savings_balance = 1000)
    then raise exception 'Transfer or adjustment changed the wrong balance'; end if;
end;
$$;

select 'Personal and business enrollment, savings adjustments, and both transfer routes verified' as result;
rollback;
