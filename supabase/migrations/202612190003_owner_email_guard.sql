-- A signed session must identify the approved account and its exact email.
alter policy "Check own membership" on public.portfolio_owner
using (
  uid = (select auth.uid())
  and lower((select auth.jwt() ->> 'email')) = 'akshhatsri7843@gmail.com'
);

-- End access for old sessions immediately if this account changes its email.
create or replace function public.register_portfolio_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if lower(new.email) = 'akshhatsri7843@gmail.com' and new.email_confirmed_at is not null then
    insert into public.portfolio_owner(uid) values(new.id) on conflict do nothing;
  elsif tg_op = 'UPDATE' then
    delete from public.portfolio_owner where uid = new.id;
  end if;
  return new;
end;
$$;
revoke execute on function public.register_portfolio_owner() from public, anon, authenticated;
create or replace trigger confirmed_portfolio_owner
after insert or update of email, email_confirmed_at on auth.users
for each row execute function public.register_portfolio_owner();
