-- ============================================================
--  Doodhwala Hisaab — Supabase Schema
--  Run this in Supabase SQL Editor (Project → SQL Editor → New Query)
-- =======================888888=====================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────
-- 1. customers
-- ─────────────────────────────────────────────
create table if not exists public.customers (
  id          uuid primary key default gen_random_uuid(),
  vendor_id   uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name        text not null,
  phone       text not null default '',
  address     text not null default '',
  qty         numeric not null default 1,
  rate        numeric not null default 60,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table public.customers enable row level security;

create policy "Vendor can manage own customers"
  on public.customers
  for all
  using  (vendor_id = auth.uid())
  with check (vendor_id = auth.uid());

-- ─────────────────────────────────────────────
-- 2. deliveries
-- ─────────────────────────────────────────────
create table if not exists public.deliveries (
  id          uuid primary key default gen_random_uuid(),
  vendor_id   uuid not null references auth.users(id) on delete cascade default auth.uid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  date        date not null,
  status      text not null check (status in ('delivered', 'skipped')),
  qty         numeric not null default 1,
  unique (customer_id, date)
);

alter table public.deliveries enable row level security;

create policy "Vendor can manage own deliveries"
  on public.deliveries
  for all
  using  (vendor_id = auth.uid())
  with check (vendor_id = auth.uid());

-- ─────────────────────────────────────────────
-- 3. profiles
-- ─────────────────────────────────────────────
create table if not exists public.profiles (
  vendor_id   uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  dairy_name  text not null default ''
);

alter table public.profiles enable row level security;

create policy "Vendor can manage own profile"
  on public.profiles
  for all
  using  (vendor_id = auth.uid())
  with check (vendor_id = auth.uid());

-- ─────────────────────────────────────────────
-- 4. Auto-create profile on signup
-- ─────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (vendor_id, dairy_name)
  values (new.id, '')
  on conflict (vendor_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
