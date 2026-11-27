-- SB ID (Satria Business ID) — Supabase Authentication & PostgreSQL RLS Blueprint
-- Target: Supabase PostgreSQL 15+ (compatible with Satria Business Co. multi-app ecosystem)
-- All user-owned tables enforce strict Row Level Security scoped to auth.uid().

create extension if not exists "pgcrypto";

-- 1. Profiles table linked 1:1 with Supabase auth.users(id)
create table if not exists public.sb_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  display_name text,
  job_title text,
  organization text not null default 'Satria Business Co.',
  phone text,
  country text not null default 'Indonesia',
  timezone text not null default 'Asia/Jakarta',
  avatar_url text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'id', 'es', 'fr', 'de', 'zh', 'ar')),
  mfa_enabled boolean not null default false,
  recovery_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Scalable Ecosystem Application Registry
create table if not exists public.sb_ecosystem_apps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  description text not null,
  launch_url text not null,
  oauth_client_slug text not null,
  is_core boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Per-User Product Access Matrix
create table if not exists public.sb_user_product_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.sb_profiles(id) on delete cascade,
  app_id uuid not null references public.sb_ecosystem_apps(id) on delete cascade,
  access_status text not null default 'active' check (access_status in ('active', 'restricted', 'revoked', 'pending')),
  role text not null default 'member' check (role in ('owner', 'admin', 'member', 'viewer')),
  sso_enabled boolean not null default true,
  last_accessed_at timestamptz,
  granted_at timestamptz not null default now(),
  unique (user_id, app_id)
);

-- 4. Subscriptions & Licenses (Commerce Provider Agnostic)
create table if not exists public.sb_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.sb_profiles(id) on delete cascade,
  app_id uuid not null references public.sb_ecosystem_apps(id) on delete cascade,
  plan_name text not null,
  license_tier text not null default 'free' check (license_tier in ('free', 'standard', 'enterprise', 'evaluation')),
  status text not null default 'active' check (status in ('active', 'not_linked', 'pending_provider')),
  license_reference text,
  billing_provider text not null default 'not_configured',
  seats_allocated integer not null default 1,
  renews_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, app_id)
);

-- 5. Security Audit Trail
create table if not exists public.sb_security_audit_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.sb_profiles(id) on delete cascade,
  event_type text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security across all tables
alter table public.sb_profiles enable row level security;
alter table public.sb_ecosystem_apps enable row level security;
alter table public.sb_user_product_access enable row level security;
alter table public.sb_subscriptions enable row level security;
alter table public.sb_security_audit_events enable row level security;

-- Table-level grants (preserving strict RLS; authenticated users cannot mutate product access or subscriptions)
grant usage on schema public to authenticated, service_role;
grant select, insert, update on public.sb_profiles to authenticated;
grant select on public.sb_ecosystem_apps to authenticated;
grant select on public.sb_user_product_access to authenticated;
grant select on public.sb_subscriptions to authenticated;
grant select on public.sb_security_audit_events to authenticated;

grant select, insert, update, delete on public.sb_profiles to service_role;
grant select, insert, update, delete on public.sb_ecosystem_apps to service_role;
grant select, insert, update, delete on public.sb_user_product_access to service_role;
grant select, insert, update, delete on public.sb_subscriptions to service_role;
grant select, insert, update, delete on public.sb_security_audit_events to service_role;

-- RLS Policies: Authenticated users can only access their own records
create policy "sb_profiles_select_own"
  on public.sb_profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "sb_profiles_insert_own"
  on public.sb_profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "sb_profiles_update_own"
  on public.sb_profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "sb_ecosystem_apps_read_authenticated"
  on public.sb_ecosystem_apps for select
  to authenticated
  using (true);

create policy "sb_product_access_select_own"
  on public.sb_user_product_access for select
  to authenticated
  using (auth.uid() = user_id);

create policy "sb_subscriptions_select_own"
  on public.sb_subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

create policy "sb_security_events_select_own"
  on public.sb_security_audit_events for select
  to authenticated
  using (auth.uid() = user_id);
