begin;
insert into auth.users (id, email, email_confirmed_at) values
  ('f1000000-0000-4000-8000-000000000001', 'staff-scope-check@example.invalid', now()),
  ('f1000000-0000-4000-8000-000000000002', 'assigned-scope-check@example.invalid', now()),
  ('f1000000-0000-4000-8000-000000000003', 'unassigned-scope-check@example.invalid', now());
insert into public.gc_accounts (id, account_number) values
  ('f1000000-0000-4000-8000-000000000001', '7429999990'),
  ('f1000000-0000-4000-8000-000000000002', '7429999980'),
  ('f1000000-0000-4000-8000-000000000003', '7429999970');
select set_config('request.jwt.claim.sub', (select id::text from public.gc_admins limit 1), true);
set local role authenticated;
do $$
declare
  staff_id constant uuid := 'f1000000-0000-4000-8000-000000000001';
  assigned_id constant uuid := 'f1000000-0000-4000-8000-000000000002';
  other_id constant uuid := 'f1000000-0000-4000-8000-000000000003';
  owner_id uuid := auth.uid();
  expected_error boolean;
begin
  perform public.gc_grant_staff('staff-scope-check@example.invalid');
  perform public.gc_set_staff_customer(staff_id, assigned_id, true);
  perform set_config('request.jwt.claim.sub', assigned_id::text, true);
  perform public.gc_support_send(assigned_id, 'Fixture message for assigned account', gen_random_uuid());
  perform set_config('request.jwt.claim.sub', other_id::text, true);
  perform public.gc_support_send(other_id, 'Fixture message for unassigned account', gen_random_uuid());
  perform set_config('request.jwt.claim.sub', staff_id::text, true);
  if (select count(*) from public.gc_my_staff_customers()) <> 1
    or exists (select 1 from public.gc_my_staff_customers() where id <> assigned_id)
    then raise exception 'Assigned account list is incorrect'; end if;
  if (select count(*) from public.gc_support_messages where account_id = assigned_id) <> 1
    or exists (select 1 from public.gc_support_messages where account_id = other_id)
    then raise exception 'Message visibility is incorrect'; end if;
  perform public.gc_support_send(assigned_id, 'Fixture staff reply', gen_random_uuid());
  expected_error := false;
  begin
    perform public.gc_support_send(other_id, 'Denied fixture reply', gen_random_uuid());
  exception when raise_exception then
    expected_error := sqlerrm = 'Conversation unavailable';
  end;
  if not expected_error then raise exception 'An unassigned reply was not denied'; end if;
  expected_error := false;
  begin
    perform public.gc_grant_staff('unassigned-scope-check@example.invalid');
  exception when raise_exception then
    expected_error := sqlerrm = 'Owner access required';
  end;
  if not expected_error then raise exception 'A staff user could grant a staff role'; end if;
  perform set_config('request.jwt.claim.sub', owner_id::text, true);
  perform public.gc_revoke_staff(staff_id);
  perform set_config('request.jwt.claim.sub', staff_id::text, true);
  if exists (select 1 from public.gc_my_staff_customers())
    or exists (select 1 from public.gc_support_messages where account_id = assigned_id)
    then raise exception 'Revocation did not remove access'; end if;
end;
$$;
select 'Staff permissions verified' as result;
rollback;
