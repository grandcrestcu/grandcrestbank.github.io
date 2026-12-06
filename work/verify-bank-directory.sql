begin;
insert into auth.users (id, email, email_confirmed_at)
  values ('f5000000-0000-4000-8000-000000000001', 'bank-directory@example.invalid', now());
select set_config('request.jwt.claim.sub', 'f5000000-0000-4000-8000-000000000001', true);
set local role authenticated;
do $$
declare denied boolean := false;
begin
  perform public.gc_enroll();
  perform public.gc_request_bank_withdrawal('checking','wire','Bank of America, National Association',1000,gen_random_uuid());
  perform public.gc_request_bank_withdrawal('savings','ach','Unlisted Example Bank',1500,gen_random_uuid());
  begin
    perform public.gc_request_bank_withdrawal('checking','wire','Bank 123456789',1000,gen_random_uuid());
  exception when raise_exception then
    denied := sqlerrm = 'Enter the bank name only';
  end;
  if not denied or not exists (select 1 from public.gc_withdrawals where destination_bank_name = 'Bank of America, National Association' and method = 'wire')
    or not exists (select 1 from public.gc_withdrawals where destination_bank_name = 'Unlisted Example Bank' and method = 'ach')
    then raise exception 'Directory selection or manual entry check failed'; end if;
end;
$$;
select 'Directory and manual bank names saved, account-like digits rejected' as result;
rollback;
