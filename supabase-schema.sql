-- ============================================================
-- RAJALUCK SUPABASE DATABASE SCHEMA + HARDENED RLS + TRIGGERS + RPCs
-- Supabase Dashboard -> SQL Editor -> New Query -> Run this!
-- Safe to re-run (idempotent) on existing projects.
-- ============================================================

-- 1. TABLES
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  uid text unique not null,
  email text,
  balance numeric(12, 2) default 1000.00 not null,
  invite_code text default 'RAJA7788',
  status text default 'active' not null,
  created_at timestamptz default now()
);

alter table public.profiles add column if not exists status text default 'active';
alter table public.profiles add column if not exists invite_code text default 'RAJA7788';
alter table public.profiles add column if not exists referred_by text;

create table if not exists public.bets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  period text not null,
  game text not null,  
  bet_type text not null,
  bet_value text not null,
  amount numeric(12, 2) not null,
  status text default 'Pending' not null,
  payout numeric(12, 2) default 0 not null,
  created_at timestamptz default now()
);

create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null,
  amount numeric(12, 2) not null,
  description text,
  created_at timestamptz default now()
);

-- 2. DATA INTEGRITY CONSTRAINTS (Idempotent)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_balance_nonneg') then
    alter table public.profiles add constraint profiles_balance_nonneg check (balance >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_status_valid') then
    alter table public.profiles add constraint profiles_status_valid check (status in ('active', 'blocked'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'bets_amount_pos') then
    alter table public.bets add constraint bets_amount_pos check (amount > 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'bets_payout_nonneg') then
    alter table public.bets add constraint bets_payout_nonneg check (payout >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'bets_status_valid') then
    alter table public.bets add constraint bets_status_valid check (status in ('Pending', 'Win', 'Lose'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'transactions_amount_nonneg') then
    alter table public.transactions add constraint transactions_amount_nonneg check (amount >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'transactions_type_valid') then
    alter table public.transactions add constraint transactions_type_valid check (type in ('credit', 'debit'));
  end if;
end $$;

-- 3. INDEXES FOR FAST QUERIES
create index if not exists idx_profiles_uid on public.profiles (uid);
create index if not exists idx_profiles_invite_code on public.profiles (upper(invite_code));
create index if not exists idx_profiles_referred_by on public.profiles (upper(referred_by));
create index if not exists idx_bets_user_created on public.bets (user_id, created_at desc);
create index if not exists idx_bets_period on public.bets (period);
create index if not exists idx_txs_user_created on public.transactions (user_id, created_at desc);

-- 4. SECURITY HELPER FUNCTIONS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'shivam@gmail.com';
$$;

create or replace function public.is_active_user(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = p_uid
      and status = 'active'
  );
$$;

-- 5. PROFILES RLS & PROTECTION TRIGGERS
alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id and status = 'active')
  with check (auth.uid() = id and status = 'active');

drop policy if exists "Admin can view all profiles" on public.profiles;
create policy "Admin can view all profiles"
  on public.profiles for select
  using (public.is_admin());

drop policy if exists "Admin can update all profiles" on public.profiles;
create policy "Admin can update all profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.enforce_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user in ('postgres', 'supabase_admin')
     or auth.role() = 'service_role'
     or public.is_admin() then
    return new;
  end if;

  if old.status = 'blocked' then
    raise exception 'Account is blocked';
  end if;

  if new.status is distinct from old.status then
    raise exception 'Cannot modify account status';
  end if;

  if new.balance < 0 then
    raise exception 'Balance cannot be negative';
  end if;

  -- Prevent users from tampering with identity fields
  new.id := old.id;
  new.uid := old.uid;
  new.email := old.email;
  new.created_at := old.created_at;
  return new;
end;
$$;

drop trigger if exists trg_enforce_profile_update on public.profiles;
create trigger trg_enforce_profile_update
  before update on public.profiles
  for each row execute procedure public.enforce_profile_update();

-- Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text := lpad((1000000 + floor(random() * 9000000)::bigint)::text, 7, '0');
  v_own_code text := 'RAJA' || upper(substr(replace(new.id::text, '-', ''), 1, 6));
  v_ref text := nullif(upper(trim(coalesce(new.raw_user_meta_data ->> 'referred_by', new.raw_user_meta_data ->> 'invite_code', ''))), '');
begin
  if v_ref = v_own_code or v_ref = v_uid then
    v_ref := null;
  end if;

  insert into public.profiles (id, uid, email, balance, invite_code, referred_by, status)
  values (
    new.id,
    v_uid,
    coalesce(new.email, new.phone, ''),
    1000.00,
    v_own_code,
    v_ref,
    'active'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. BETS RLS & PROTECTION TRIGGERS
alter table public.bets enable row level security;

drop policy if exists "Users can view own bets" on public.bets;
create policy "Users can view own bets"
  on public.bets for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own bets" on public.bets;
create policy "Users can insert own bets"
  on public.bets for insert
  with check (auth.uid() = user_id and public.is_active_user(auth.uid()));

drop policy if exists "Users can update own pending bets" on public.bets;
create policy "Users can update own pending bets"
  on public.bets for update
  using (auth.uid() = user_id and status = 'Pending' and public.is_active_user(auth.uid()))
  with check (auth.uid() = user_id and status in ('Pending', 'Win', 'Lose') and payout >= 0);

drop policy if exists "Admin can view all bets" on public.bets;
create policy "Admin can view all bets"
  on public.bets for select
  using (public.is_admin());

drop policy if exists "Admin can update all bets" on public.bets;
create policy "Admin can update all bets"
  on public.bets for update
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.enforce_bet_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user in ('postgres', 'supabase_admin')
     or auth.role() = 'service_role'
     or public.is_admin() then
    return new;
  end if;

  if old.status <> 'Pending' then
    raise exception 'Settled bets cannot be modified';
  end if;

  new.id := old.id;
  new.user_id := old.user_id;
  new.period := old.period;
  new.game := old.game;
  new.bet_type := old.bet_type;
  new.bet_value := old.bet_value;
  new.amount := old.amount;
  new.created_at := old.created_at;
  return new;
end;
$$;

drop trigger if exists trg_enforce_bet_update on public.bets;
create trigger trg_enforce_bet_update
  before update on public.bets
  for each row execute procedure public.enforce_bet_update();

-- 7. TRANSACTIONS RLS
alter table public.transactions enable row level security;

drop policy if exists "Users can view own transactions" on public.transactions;
create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own transactions" on public.transactions;
create policy "Users can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id and public.is_active_user(auth.uid()));

drop policy if exists "Admin can view all transactions" on public.transactions;
create policy "Admin can view all transactions"
  on public.transactions for select
  using (public.is_admin());

drop policy if exists "Admin can insert admin transactions" on public.transactions;
create policy "Admin can insert admin transactions"
  on public.transactions for insert
  with check (public.is_admin());

-- 8. ATOMIC SERVER-SIDE RPCs (Race-Condition Safe)
create or replace function public.place_bet(
  p_period text,
  p_game text,
  p_bet_type text,
  p_bet_value text,
  p_amount numeric
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_bal numeric(12, 2);
  v_status text;
  v_bet_id uuid;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'Invalid bet amount';
  end if;

  select balance, status
  into v_bal, v_status
  from public.profiles
  where id = v_uid
  for update;

  if not found then
    raise exception 'Profile not found';
  end if;

  if v_status = 'blocked' then
    raise exception 'Account is blocked';
  end if;

  if v_bal < p_amount then
    raise exception 'Insufficient balance';
  end if;

  update public.profiles
  set balance = balance - p_amount
  where id = v_uid;

  insert into public.bets (user_id, period, game, bet_type, bet_value, amount, status)
  values (v_uid, p_period, p_game, p_bet_type, p_bet_value, p_amount, 'Pending')
  returning id into v_bet_id;

  insert into public.transactions (user_id, type, amount, description)
  values (v_uid, 'debit', p_amount, format('Bet on %s (%s)', p_bet_value, p_period));

  return v_bet_id;
end;
$$;

create or replace function public.admin_adjust_balance(
  p_target_user_id uuid,
  p_mode text,
  p_amount numeric
)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_old_bal numeric(12, 2);
  v_new_bal numeric(12, 2);
  v_delta numeric(12, 2);
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if p_amount is null or p_amount < 0 then
    raise exception 'Amount must be non-negative';
  end if;

  select balance into v_old_bal
  from public.profiles
  where id = p_target_user_id
  for update;

  if not found then
    raise exception 'Target user profile not found';
  end if;

  if p_mode = 'set' then
    v_new_bal := greatest(0, round(p_amount, 2));
  elsif p_mode = 'add' then
    v_new_bal := greatest(0, round(v_old_bal + p_amount, 2));
  elsif p_mode = 'deduct' then
    v_new_bal := greatest(0, round(v_old_bal - p_amount, 2));
  else
    raise exception 'Invalid mode: %', p_mode;
  end if;

  v_delta := round(v_new_bal - v_old_bal, 2);

  update public.profiles
  set balance = v_new_bal
  where id = p_target_user_id;

  insert into public.transactions (user_id, type, amount, description)
  values (
    p_target_user_id,
    case when v_delta >= 0 then 'credit' else 'debit' end,
    abs(v_delta),
    format('Admin manual %s: ₹%s (₹%s → ₹%s)', p_mode, round(p_amount, 2), v_old_bal, v_new_bal)
  );

  return v_new_bal;
end;
$$;

create or replace function public.get_team_report(p_date date default null)
returns table (
  uid text,
  level integer,
  deposit_amount numeric,
  first_deposit_amount numeric,
  bet_amount numeric,
  commission numeric,
  joined_date text
)
language sql
stable
security definer
set search_path = public
as $$
  with recursive me as (
    select id, uid, invite_code
    from public.profiles
    where id = auth.uid()
  ),
  downline as (
    select
      p.id,
      p.uid,
      p.invite_code,
      p.created_at,
      1 as level
    from public.profiles p
    join me on (
      upper(coalesce(p.referred_by, '')) = upper(coalesce(me.invite_code, ''))
      or upper(coalesce(p.referred_by, '')) = upper(coalesce(me.uid, ''))
    )
    where p.id <> me.id
      and coalesce(p.referred_by, '') <> ''

    union all

    select
      p.id,
      p.uid,
      p.invite_code,
      p.created_at,
      d.level + 1 as level
    from public.profiles p
    join downline d on (
      upper(coalesce(p.referred_by, '')) = upper(coalesce(d.invite_code, ''))
      or upper(coalesce(p.referred_by, '')) = upper(coalesce(d.uid, ''))
    )
    where d.level < 3
      and p.id <> d.id
      and coalesce(p.referred_by, '') <> ''
  ),
  dep_stats as (
    select
      t.user_id,
      coalesce(sum(case when p_date is null or (t.created_at at time zone 'Asia/Kolkata')::date = p_date then t.amount else 0 end), 0) as dep_amt,
      min(t.created_at) as first_dep_at,
      (array_agg(t.amount order by t.created_at asc))[1] as first_dep_amt
    from public.transactions t
    where t.type = 'credit'
      and lower(coalesce(t.description, '')) like 'deposit%'
    group by t.user_id
  ),
  bet_stats as (
    select
      b.user_id,
      coalesce(sum(b.amount), 0) as bet_amt
    from public.bets b
    where p_date is null or (b.created_at at time zone 'Asia/Kolkata')::date = p_date
    group by b.user_id
  )
  select
    d.uid,
    d.level,
    round(coalesce(ds.dep_amt, 0), 2) as deposit_amount,
    round(
      case
        when ds.first_dep_at is not null
         and (p_date is null or (ds.first_dep_at at time zone 'Asia/Kolkata')::date = p_date)
        then coalesce(ds.first_dep_amt, 0)
        else 0
      end,
      2
    ) as first_deposit_amount,
    round(coalesce(bs.bet_amt, 0), 2) as bet_amount,
    round(
      coalesce(bs.bet_amt, 0) * case d.level when 1 then 0.005 when 2 then 0.002 else 0.001 end,
      2
    ) as commission,
    to_char(d.created_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as joined_date
  from downline d
  left join dep_stats ds on ds.user_id = d.id
  left join bet_stats bs on bs.user_id = d.id
  where p_date is null
     or (d.created_at at time zone 'Asia/Kolkata')::date = p_date
     or coalesce(ds.dep_amt, 0) > 0
     or coalesce(bs.bet_amt, 0) > 0
  order by d.level asc, d.created_at desc;
$$;

grant execute on function public.place_bet(text, text, text, text, numeric) to authenticated;
grant execute on function public.admin_adjust_balance(uuid, text, numeric) to authenticated;
grant execute on function public.get_team_report(date) to authenticated;

-- 9. BACKFILL PROFILES & UNIQUE INVITE CODES FOR ANY PRE-EXISTING AUTH USERS
insert into public.profiles (id, uid, email, balance, invite_code, status)
select
  u.id,
  lpad((1000000 + (('x' || substr(replace(u.id::text, '-', ''), 1, 8))::bit(32)::bigint % 9000000))::text, 7, '0'),
  coalesce(u.email, u.phone, ''),
  1000.00,
  'RAJA' || upper(substr(replace(u.id::text, '-', ''), 1, 6)),
  'active'
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;

update public.profiles
set uid = lpad((1000000 + abs(('x' || substr(replace(id::text, '-', ''), 1, 8))::bit(32)::bigint % 9000000))::text, 7, '0')
where uid !~ '^[0-9]+$';

update public.profiles
set invite_code = 'RAJA' || upper(substr(replace(id::text, '-', ''), 1, 6))
where invite_code is null or invite_code = 'RAJA7788';
