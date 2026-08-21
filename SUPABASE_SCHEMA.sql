-- Tennis Growth 2.0
-- TG2 014 proposed production schema.
-- Run only after reviewing in the Supabase SQL editor.
-- No service-role credentials belong in the browser.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  primary_role text check (primary_role in ('independent_coach','head_coach','business_owner','committee')),
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  business_name text,
  location text,
  venues integer,
  courts integer,
  coaches integer,
  customers integer,
  weekly_hours numeric,
  pricing_context text,
  priority text,
  notes text,
  updated_at timestamptz not null default now()
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  journey text not null check (journey in ('solve','opportunities','review','numbers')),
  role text not null,
  status text not null default 'in_progress',
  title text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.plan_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete set null,
  title text not null,
  reason text,
  source text,
  measure text,
  status text not null default 'To Do',
  priority text,
  target_date date,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expert_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete set null,
  source_journey text,
  summary text not null,
  status text not null default 'Submitted',
  payload jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.progress_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_action_id uuid references public.plan_actions(id) on delete set null,
  outcome text,
  blockers text,
  lesson text,
  next_step text,
  financial_impact numeric,
  hours_impact numeric,
  customers_impact numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  linked_expert_review_id uuid references public.expert_reviews(id) on delete set null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.business_profiles enable row level security;
alter table public.assessments enable row level security;
alter table public.plan_actions enable row level security;
alter table public.expert_reviews enable row level security;
alter table public.progress_records enable row level security;
alter table public.notifications enable row level security;

create policy "profiles_owner_all" on public.profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "business_profiles_owner_all" on public.business_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "assessments_owner_all" on public.assessments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "plan_actions_owner_all" on public.plan_actions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "expert_reviews_owner_select" on public.expert_reviews
  for select using (auth.uid() = user_id);

create policy "expert_reviews_owner_insert" on public.expert_reviews
  for insert with check (auth.uid() = user_id);

create policy "expert_reviews_owner_update" on public.expert_reviews
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "progress_records_owner_all" on public.progress_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "notifications_owner_select" on public.notifications
  for select using (auth.uid() = user_id);

create policy "notifications_owner_update" on public.notifications
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
