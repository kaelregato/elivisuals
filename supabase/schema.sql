-- Run this entire file in the Supabase SQL Editor.
-- The website accesses these tables only through server-side code using the service-role key.

create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null check (category in ('VSL', 'Classic', 'Animation')),
  description text not null,
  client text,
  video_url text not null,
  video_public_id text,
  poster_url text,
  poster_public_id text,
  tools text[] not null default '{}',
  featured boolean not null default false,
  orientation text not null default 'vertical' check (orientation in ('vertical', 'landscape', 'square')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile (
  id integer primary key default 1 check (id = 1),
  full_name text not null default 'Eli',
  headline text not null default 'E-commerce Video Editor & AI Creative Specialist',
  about text not null default '',
  email text not null default '',
  phone text not null default '',
  location text not null default 'Philippines · Available worldwide',
  resume_url text,
  resume_public_id text,
  availability text not null default 'Available for freelance and long-term editing work',
  calendly_url text not null default '',
  linkedin_url text not null default '',
  upwork_url text not null default '',
  github_url text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  project_type text not null default 'General inquiry',
  budget text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;
alter table public.profile enable row level security;
alter table public.inquiries enable row level security;

-- No public policies are intentionally created. The Next.js server uses the
-- Supabase service-role key. Never expose that key in browser code.

insert into public.profile (
  id,
  full_name,
  headline,
  about,
  email,
  location,
  availability
)
values (
  1,
  'Eli',
  'E-commerce Video Editor & AI Creative Specialist',
  'I create conversion-focused e-commerce videos, direct-response VSLs, classic social ads, and realistic AI-assisted animation. My workflow combines persuasive pacing, precise B-roll, natural-looking AI visuals, sound design, and platform-ready delivery.',
  'your@email.com',
  'Philippines · Available worldwide',
  'Available for freelance and long-term editing work'
)
on conflict (id) do nothing;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists profile_set_updated_at on public.profile;
create trigger profile_set_updated_at
before update on public.profile
for each row execute function public.set_updated_at();
