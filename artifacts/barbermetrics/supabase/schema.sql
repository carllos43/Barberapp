create extension if not exists "pgcrypto";

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(12,2) not null default 0,
  cost numeric(12,2) not null default 0,
  duration_minutes integer not null default 30,
  is_active boolean not null default true
);

create table if not exists public.attendances (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  start_time timestamptz not null,
  end_time timestamptz not null,
  service_id uuid references public.services(id) on delete set null,
  custom_service_name text,
  value numeric(12,2) not null default 0,
  profit numeric(12,2) not null default 0,
  client_name text,
  status text not null default 'completed' check (status in ('completed','cancelled')),
  worked_minutes integer not null default 0,
  paused_minutes integer not null default 0,
  pause_reason text
);

create table if not exists public.daily_goals (
  date date primary key,
  target_amount numeric(12,2) not null default 0
);

create table if not exists public.fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amount numeric(12,2) not null default 0,
  due_date date not null,
  is_recurring boolean not null default false
);

create table if not exists public.variable_expenses (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  name text not null,
  amount numeric(12,2) not null default 0,
  category text not null default 'Geral'
);

create table if not exists public.time_records (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  worked_hours numeric(10,2) not null default 0,
  paused_hours numeric(10,2) not null default 0,
  hourly_rate numeric(12,2) not null default 0,
  total_earnings numeric(12,2) not null default 0,
  debt_balance numeric(12,2) not null default 0
);

alter table public.services enable row level security;
alter table public.attendances enable row level security;
alter table public.daily_goals enable row level security;
alter table public.fixed_expenses enable row level security;
alter table public.variable_expenses enable row level security;
alter table public.time_records enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='services' and policyname='personal_all_services') then
    create policy personal_all_services on public.services for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='attendances' and policyname='personal_all_attendances') then
    create policy personal_all_attendances on public.attendances for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='daily_goals' and policyname='personal_all_daily_goals') then
    create policy personal_all_daily_goals on public.daily_goals for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='fixed_expenses' and policyname='personal_all_fixed_expenses') then
    create policy personal_all_fixed_expenses on public.fixed_expenses for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='variable_expenses' and policyname='personal_all_variable_expenses') then
    create policy personal_all_variable_expenses on public.variable_expenses for all using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='time_records' and policyname='personal_all_time_records') then
    create policy personal_all_time_records on public.time_records for all using (true) with check (true);
  end if;
end $$;

alter publication supabase_realtime add table public.services;
alter publication supabase_realtime add table public.attendances;
alter publication supabase_realtime add table public.daily_goals;
alter publication supabase_realtime add table public.fixed_expenses;
alter publication supabase_realtime add table public.variable_expenses;
alter publication supabase_realtime add table public.time_records;
