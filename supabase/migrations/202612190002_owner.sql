-- Run as the database owner, independently of the caller's RLS role.
create function public.register_portfolio_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if lower(new.email) = 'akshhatsri7843@gmail.com' and new.email_confirmed_at is not null then
   insert into public.portfolio_owner(uid) values(new.id) on conflict do nothing;
 end if;
 return new;
end;
$$;
revoke execute on function public.register_portfolio_owner() from public,anon,authenticated;
create trigger confirmed_portfolio_owner after insert or update of email_confirmed_at on auth.users
for each row execute function public.register_portfolio_owner();
