-- ============================================================
-- RAJALUCK SUPABASE DATABASE SCHEMA + ADMIN RLS POLICIES
-- Supabase Dashboard -> SQL Editor -> New Query -> Run this!
-- ============================================================

-- 1. Profiles Table (User Wallet, UID & Status)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  uid text unique not null,
  email text,
  balance numeric(12, 2) default 1000.00 not null,
  invite_code text default 'RAJA7788',
  status text default 'active',
  created_at timestamptz default now()
);

alter table public.profiles add column if not exists status text default 'active';

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

drop policy if exists "Admin can view all profiles" on public.profiles;
create policy "Admin can view all profiles"
  on public.profiles for select
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'shivam@gmail.com');

drop policy if exists "Admin can update all profiles" on public.profiles;
create policy "Admin can update all profiles"
  on public.profiles for update
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'shivam@gmail.com');

-- Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, uid, email, balance)
  values (
    new.id,
    upper(substr(replace(new.id::text, '-', ''), 1, 8)),
    new.email,
    1000.00
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Bets Table
create table if not exists public.bets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  period text not null,
  game text not null,
  bet_type text not null,
  bet_value text not null,
  amount numeric(12, 2) not null,
  status text default 'Pending',
  payout numeric(12, 2) default 0,
  created_at timestamptz default now()
);

alter table public.bets enable row level security;

drop policy if exists "Users can view own bets" on public.bets;
create policy "Users can view own bets"
  on public.bets for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own bets" on public.bets;
create policy "Users can insert own bets"
  on public.bets for insert with check (auth.uid() = user_id);

drop policy if exists "Admin can view all bets" on public.bets;
create policy "Admin can view all bets"
  on public.bets for select
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'shivam@gmail.com');

-- 3. Transactions Table (Deposit / Withdraw / Bonus / Admin Manual)
create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null,
  amount numeric(12, 2) not null,
  description text,
  created_at timestamptz default now()
);

alter table public.transactions enable row level security;

drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions"
  on public.transactions for select using (auth.uid() = user_id);

drop policy if exists "Users can insert own transactions" on public.transactions;
create policy "Users can insert own transactions"
  on public.transactions for insert with check (auth.uid() = user_id);

drop policy if exists "Admin can view all transactions" on public.transactions;
create policy "Admin can view all transactions"
  on public.transactions for select
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = 'shivam@gmail.com');

drop policy if exists "Admin can insert admin transactions" on public.transactions;
create policy "Admin can insert admin transactions"
  on public.transactions for insert
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = 'shivam@gmail.com');
