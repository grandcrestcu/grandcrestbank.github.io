begin;
insert into auth.users (id, email, email_confirmed_at) values
  ('f3000000-0000-4000-8000-000000000001', 'withdrawal-check@example.invalid', now()),
  ('f3000000-0000-4000-8000-000000000002', 'withdrawal-other@example.invalid', now());
select set_config('request.jwt.claim.sub', (select id::text from public.gc_admins limit 1), true);
set local role authenticated;
do $$
declare
  administrator uuid := auth.uid();
  customer constant uuid := 'f3000000-0000-4000-8000-000000000001';
  other_customer constant uuid := 'f3000000-0000-4000-8000-000000000002';
  approved_request uuid := gen_random_uuid();
  rejected_request uuid := gen_random_uuid();
  oversized_request uuid := gen_random_uuid();
  denied boolean;
begin
  perform set_config('request.jwt.claim.sub', customer::text, true);
  perform public.gc_enroll();
  perform public.gc_request_withdrawal('savings', 'crypto', 'crypto-sandbox', 500, approved_request);
  perform public.gc_request_withdrawal('savings', 'wire', 'north', 200, rejected_request);
  perform public.gc_request_withdrawal('savings', 'ach', 'harbor', 10000, oversized_request);
  denied := false;
  begin
    perform public.gc_request_withdrawal('savings', 'paypal', 'north', 100, gen_random_uuid());
  exception when raise_exception then
    denied := sqlerrm = 'Choose a preset test destination';
  end;
  if not denied then raise exception 'An invalid test destination was accepted'; end if;
  denied := false;
  begin
    perform public.gc_review_withdrawal(approved_request, true);
  exception when raise_exception then
    denied := sqlerrm = 'Administrator access required';
  end;
  if not denied then raise exception 'Customer could approve a withdrawal'; end if;
  perform set_config('request.jwt.claim.sub', other_customer::text, true);
  if exists (select 1 from public.gc_withdrawals where id = approved_request)
    then raise exception 'Another customer could see a withdrawal'; end if;
  perform set_config('request.jwt.claim.sub', administrator::text, true);
  perform public.gc_adjust_by_number((select savings_number from public.gc_accounts where id = customer), 1000, 'Fixture credit', gen_random_uuid());
  perform public.gc_review_withdrawal(approved_request, true);
  perform public.gc_review_withdrawal(rejected_request, false);
  denied := false;
  begin
    perform public.gc_review_withdrawal(oversized_request, true);
  exception when raise_exception then
    denied := sqlerrm = 'This change would take the account below zero or above its balance limit';
  end;
  if not denied then raise exception 'An overdrawn withdrawal was approved'; end if;
  if not exists (select 1 from public.gc_accounts where id = customer and balance = 0 and savings_balance = 500)
    or not exists (select 1 from public.gc_withdrawals where id = approved_request and status = 'approved' and crypto_satoshis = 5000)
    or not exists (select 1 from public.gc_withdrawals where id = rejected_request and status = 'rejected')
    or not exists (select 1 from public.gc_withdrawals where id = oversized_request and status = 'pending')
    then raise exception 'Withdrawal status, conversion, or balance was incorrect'; end if;
end;
$$;
select 'Withdrawal approval, rejection, conversion, and access checks passed' as result;
rollback;
