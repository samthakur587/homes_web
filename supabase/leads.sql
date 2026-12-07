create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  email text not null,
  products text[] not null,
  pincode text not null,
  out_of_area boolean not null default false,
  user_agent text
);

alter table public.leads enable row level security;
