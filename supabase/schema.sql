-- Run this in Supabase SQL Editor (Project -> SQL Editor -> New query)

-- 1. Daily income/expense transactions (cash + online)
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null default current_date,
  kind text not null check (kind in ('income', 'expense')),
  mode text not null check (mode in ('cash', 'online')),
  amount numeric(12,2) not null check (amount > 0),
  category text,
  note text,
  created_at timestamptz default now()
);

-- 2. Credit customers
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  opening_balance numeric(12,2) not null default 0,
  created_at timestamptz default now()
);

-- 3. Credit ledger entries (sale on credit = balance up, payment received = balance down)
create table if not exists credit_entries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  entry_date date not null default current_date,
  kind text not null check (kind in ('sale', 'payment')),
  amount numeric(12,2) not null check (amount > 0),
  mode text check (mode in ('cash', 'online', null)),
  note text,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table transactions enable row level security;
alter table customers enable row level security;
alter table credit_entries enable row level security;

-- Only logged-in users (you / your staff) can read or write.
-- This keeps your financial data private even though the anon key is public in the app.
create policy "authenticated full access" on transactions
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "authenticated full access" on customers
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "authenticated full access" on credit_entries
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Handy view: current balance per customer
create or replace view customer_balances as
select
  c.id,
  c.name,
  c.phone,
  c.opening_balance
    + coalesce(sum(case when ce.kind = 'sale' then ce.amount else 0 end), 0)
    - coalesce(sum(case when ce.kind = 'payment' then ce.amount else 0 end), 0) as balance
from customers c
left join credit_entries ce on ce.customer_id = c.id
group by c.id, c.name, c.phone, c.opening_balance;
