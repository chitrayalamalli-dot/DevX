-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Complaints Table
create table public.complaints (
  id uuid default uuid_generate_v4() primary key,
  text text not null,
  summary text not null,
  is_anonymous boolean default true,
  is_sensitive boolean default false,
  status text default 'received' check (status in ('received', 'in_progress', 'resolved')),
  verification_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Updates (Chat messages/Timeline) Table
create table public.updates (
  id uuid default uuid_generate_v4() primary key,
  complaint_id uuid references public.complaints(id) on delete cascade not null,
  message text not null,
  proof_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Verifications Table (For thumbs up)
create table public.verifications (
  id uuid default uuid_generate_v4() primary key,
  complaint_id uuid references public.complaints(id) on delete cascade not null,
  user_id uuid, -- Optional if we track users
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Note: In a real production system, you would want to set up RLS (Row Level Security) 
-- policies to prevent unauthorized access, particularly to sensitive complaints.

-- Storage Bucket Setup
insert into storage.buckets (id, name, public) values ('proofs', 'proofs', true);

-- Example RLS Policy for public access to non-sensitive complaints:
-- alter table public.complaints enable row level security;
-- create policy "Allow public viewing of non-sensitive complaints" on public.complaints 
-- for select using (is_sensitive = false);
