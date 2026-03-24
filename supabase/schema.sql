create table if not exists profiles (
  id uuid primary key,
  email text unique,
  full_name text,
  role text check (role in ('admin', 'engineer', 'viewer')) default 'engineer',
  created_at timestamptz default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id),
  project_name text not null,
  client_name text,
  category text not null,
  payload jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table projects enable row level security;

create policy "users can view own projects" on projects for select using (auth.uid() = owner_id);
create policy "users can insert own projects" on projects for insert with check (auth.uid() = owner_id);
create policy "users can update own projects" on projects for update using (auth.uid() = owner_id);
create policy "admins can read all projects" on projects for select using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
