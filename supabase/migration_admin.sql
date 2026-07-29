-- ============================================================
-- Adds an admin role: admins see everyone's data, staff see only their own.
-- Run this in Supabase SQL Editor.
-- ============================================================

-- 1. Add an is_admin flag to profiles
alter table profiles add column if not exists is_admin boolean not null default false;

-- 2. Helper function: checks if the CURRENT logged-in user is an admin.
--    security definer lets it bypass RLS internally so it doesn't cause
--    infinite recursion when used inside other tables' policies.
create or replace function public.is_admin()
returns boolean as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false);
$$ language sql security definer stable;

-- 3. Let admins read every profile (needed to show staff names on the dashboard)
drop policy if exists "user can view own profile" on profiles;
create policy "view own or admin views all" on profiles
  for select using (auth.uid() = id or public.is_admin());

-- 4. Re-point user_id foreign keys at `profiles` instead of `auth.users`.
--    (profiles.id already mirrors auth.users.id via the trigger from before)
--    This lets us join transactions -> profiles to show "who entered this".
alter table transactions drop constraint if exists transactions_user_id_fkey;
alter table transactions add constraint transactions_user_id_fkey
  foreign key (user_id) references profiles(id) on delete cascade;

alter table customers drop constraint if exists customers_user_id_fkey;
alter table customers add constraint customers_user_id_fkey
  foreign key (user_id) references profiles(id) on delete cascade;

alter table credit_entries drop constraint if exists credit_entries_user_id_fkey;
alter table credit_entries add constraint credit_entries_user_id_fkey
  foreign key (user_id) references profiles(id) on delete cascade;

-- 5. Replace "own rows only" policies with "own rows, or all rows if admin"
drop policy if exists "own rows only" on transactions;
create policy "select own or admin" on transactions
  for select using (auth.uid() = user_id or public.is_admin());
create policy "insert own" on transactions
  for insert with check (auth.uid() = user_id);
create policy "update own" on transactions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own or admin" on transactions
  for delete using (auth.uid() = user_id or public.is_admin());

drop policy if exists "own rows only" on customers;
create policy "select own or admin" on customers
  for select using (auth.uid() = user_id or public.is_admin());
create policy "insert own" on customers
  for insert with check (auth.uid() = user_id);
create policy "update own or admin" on customers
  for update using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());
create policy "delete own or admin" on customers
  for delete using (auth.uid() = user_id or public.is_admin());

drop policy if exists "own rows only" on credit_entries;
create policy "select own or admin" on credit_entries
  for select using (auth.uid() = user_id or public.is_admin());
create policy "insert own" on credit_entries
  for insert with check (auth.uid() = user_id);
create policy "update own or admin" on credit_entries
  for update using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());
create policy "delete own or admin" on credit_entries
  for delete using (auth.uid() = user_id or public.is_admin());

-- 6. Rebuild the balances view so it respects the querying user's RLS
--    (security_invoker makes the view use the caller's permissions, not the owner's)
create or replace view customer_balances
  with (security_invoker = true) as
select
  c.id,
  c.user_id,
  c.name,
  c.phone,
  c.opening_balance
    + coalesce(sum(case when ce.kind = 'sale' then ce.amount else 0 end), 0)
    - coalesce(sum(case when ce.kind = 'payment' then ce.amount else 0 end), 0) as balance
from customers c
left join credit_entries ce on ce.customer_id = c.id
group by c.id, c.user_id, c.name, c.phone, c.opening_balance;

-- ============================================================
-- 7. Make yourself an admin — run this LAST, with your own user id.
--    Find your id in Supabase Dashboard -> Authentication -> Users.
-- ============================================================
-- update profiles set is_admin = true where id = 'YOUR-USER-ID-HERE';
