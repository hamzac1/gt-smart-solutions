-- GT Smart Solutions: secure admin-only access for the existing bigint schema.
-- Create an administrator in Supabase Authentication first, then insert their
-- Auth user UUID into public.admin_users using the instructions in README.md.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

create or replace function public.is_gt_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_gt_admin() from public;
grant execute on function public.is_gt_admin() to authenticated;

drop policy if exists "Admins can read own admin record" on public.admin_users;
create policy "Admins can read own admin record"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'categories','suppliers','products','customers',
    'orders','order_items','stock_movements'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists "GT admins manage rows" on public.%I', table_name);
    execute format(
      'create policy "GT admins manage rows" on public.%I for all to authenticated using (public.is_gt_admin()) with check (public.is_gt_admin())',
      table_name
    );
  end loop;
end $$;


-- Grant the authenticated role the SQL privileges needed by the client SDK;
-- RLS above still limits these privileges to registered administrators.
grant select, insert, update, delete on table
  public.categories, public.suppliers, public.products, public.customers,
  public.orders, public.order_items, public.stock_movements
  to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- No anonymous/public write policy is created. Only UUIDs listed in
-- public.admin_users can read or change business records.
