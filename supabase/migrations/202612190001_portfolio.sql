create table public.portfolio (
  id int primary key check (id = 1),
  content jsonb check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 1000000),
  revision int not null default 0
);
insert into public.portfolio (id) values (1);
alter table public.portfolio enable row level security;
revoke all on public.portfolio from anon, authenticated;
grant select on public.portfolio to anon, authenticated;
grant update (content, revision) on public.portfolio to authenticated;
create policy "Read portfolio" on public.portfolio for select to anon, authenticated using (true);

-- Bind access to one confirmed Auth identity. Never trust editable user metadata.
create table public.portfolio_owner (
  uid uuid primary key references auth.users(id) on delete cascade,
  singleton boolean unique not null default true check(singleton)
);
alter table public.portfolio_owner enable row level security;
revoke all on public.portfolio_owner from anon, authenticated;
grant select on public.portfolio_owner to authenticated;
create policy "Check own membership" on public.portfolio_owner for select to authenticated
using (uid = (select auth.uid()));
create policy "Owner publishes" on public.portfolio for update to authenticated
using (exists(select 1 from public.portfolio_owner where uid = (select auth.uid())))
with check (id = 1 and content is not null);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-images','portfolio-images',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy "Owner uploads images" on storage.objects for insert to authenticated
with check (bucket_id = 'portfolio-images' and exists(select 1 from public.portfolio_owner where uid = (select auth.uid())));
