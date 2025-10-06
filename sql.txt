-- Enable needed extensions
create extension if not exists "uuid-ossp";

-- Auth schema is managed by Supabase. We reference auth.users via UUID.

-- ========== TABLE: users ==========
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  gender text check (gender in ('male','female','other') or gender is null),
  avatar_url text,
  cover_photo text,
  bio text,
  isPrivate boolean default false,
  socialLinks jsonb,
  username text unique,
  country text,
  page_type text,
  location text,
  availability text,
  created_at timestamp with time zone default now()
);

-- Helpful index for lookups
create index if not exists users_username_idx on public.users (username);

-- ========== TABLE: subjects ==========
create table if not exists public.subjects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null,
  created_at timestamp with time zone default now()
);
create index if not exists subjects_user_id_idx on public.subjects (user_id);
create index if not exists subjects_user_created_idx on public.subjects (user_id, created_at);

-- ========== TABLE: pomodoro_sessions ==========
create table if not exists public.pomodoro_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  start_time timestamp with time zone not null,
  end_time timestamp with time zone,
  duration integer, -- seconds
  completed boolean default false,
  created_at timestamp with time zone default now()
);
create index if not exists pomodoro_sessions_user_idx on public.pomodoro_sessions (user_id);
create index if not exists pomodoro_sessions_user_start_idx on public.pomodoro_sessions (user_id, start_time);
create index if not exists pomodoro_sessions_created_idx on public.pomodoro_sessions (created_at);

-- ========== TABLE: user_streaks ==========
create table if not exists public.user_streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_streak integer not null default 0,
  highest_streak integer not null default 0,
  last_streak_date date,
  created_at timestamp with time zone default now()
);

-- ========== TABLE: groups ==========
create table if not exists public.groups (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  rules text,
  username text unique, -- slug/handle for group
  is_public boolean default true,
  members_approval boolean default false,
  group_type text, -- free-form; UI uses a fixed set
  cover_photo_url text,
  banned_users uuid[] default '{}',
  created_by uuid not null references auth.users(id) on delete set null,
  created_at timestamp with time zone default now()
);
create index if not exists groups_username_idx on public.groups (username);
create index if not exists groups_created_idx on public.groups (created_at);

-- ========== TABLE: group_members ==========
create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','moderator','admin','owner','creator')),
  status text not null default 'approved' check (status in ('approved','pending')),
  warned boolean default false,
  joined_at timestamp with time zone default now(),
  primary key (group_id, user_id)
);
create index if not exists group_members_group_idx on public.group_members (group_id);
create index if not exists group_members_user_idx on public.group_members (user_id);
create index if not exists group_members_joined_idx on public.group_members (group_id, joined_at desc);

-- ========== TABLE: tasks ==========
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  completed boolean not null default false,
  color text not null,
  created_at timestamp with time zone default now()
);
create index if not exists tasks_user_created_idx on public.tasks (user_id, created_at);

-- ========== RLS POLICIES ==========
alter table public.users enable row level security;
alter table public.subjects enable row level security;
alter table public.pomodoro_sessions enable row level security;
alter table public.user_streaks enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.tasks enable row level security;

-- Users: each user can view all public profiles or all users? App reads many users for leaderboards and groups.
-- We'll allow read to authenticated, write only to owner.
drop policy if exists "users_read_all_auth" on public.users;
create policy "users_read_all_auth" on public.users
  for select to authenticated
  using (true);

drop policy if exists "users_update_own" on public.users;
create policy "users_update_own" on public.users
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "users_insert_self" on public.users;
create policy "users_insert_self" on public.users
  for insert to authenticated
  with check (auth.uid() = id);

-- Subjects: owner-only access
drop policy if exists "subjects_owner_select" on public.subjects;
create policy "subjects_owner_select" on public.subjects
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "subjects_owner_insert" on public.subjects;
create policy "subjects_owner_insert" on public.subjects
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "subjects_owner_update" on public.subjects;
create policy "subjects_owner_update" on public.subjects
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "subjects_owner_delete" on public.subjects;
create policy "subjects_owner_delete" on public.subjects
  for delete to authenticated
  using (user_id = auth.uid());

-- Pomodoro sessions: owner-only access; app aggregates across many users for groups/leaderboard.
-- For those screens, app fetches sessions for multiple users. That requires broader read access.
-- Grant read of selected columns to authenticated for aggregation.
drop policy if exists "pomodoro_owner_crud" on public.pomodoro_sessions;
create policy "pomodoro_owner_crud" on public.pomodoro_sessions
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "pomodoro_read_for_stats" on public.pomodoro_sessions;
create policy "pomodoro_read_for_stats" on public.pomodoro_sessions
  for select to authenticated
  using (true);

-- User streaks: owner read/write; app reads others' streaks on public profiles, so allow select to authenticated.
drop policy if exists "streaks_owner_write" on public.user_streaks;
create policy "streaks_owner_write" on public.user_streaks
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "streaks_select_all_auth" on public.user_streaks;
create policy "streaks_select_all_auth" on public.user_streaks
  for select to authenticated
  using (true);

-- Groups: readable to authenticated; updates limited to group admins via app logic (no admin role at DB here).
drop policy if exists "groups_select_auth" on public.groups;
create policy "groups_select_auth" on public.groups
  for select to authenticated
  using (true);

drop policy if exists "groups_insert_auth" on public.groups;
create policy "groups_insert_auth" on public.groups
  for insert to authenticated
  with check (created_by = auth.uid());

drop policy if exists "groups_update_creator" on public.groups;
create policy "groups_update_creator" on public.groups
  for update to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

-- Group members: readable to authenticated for joins/leaderboards; write limited to member themselves for join/leave and creators via app logic.
drop policy if exists "gm_select_auth" on public.group_members;
create policy "gm_select_auth" on public.group_members
  for select to authenticated
  using (true);

drop policy if exists "gm_insert_self_join" on public.group_members;
create policy "gm_insert_self_join" on public.group_members
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "gm_update_self" on public.group_members;
create policy "gm_update_self" on public.group_members
  for update to authenticated
  using (user_id = auth.uid());

drop policy if exists "gm_delete_self" on public.group_members;
create policy "gm_delete_self" on public.group_members
  for delete to authenticated
  using (user_id = auth.uid());

-- Tasks: owner-only access
drop policy if exists "tasks_owner_select" on public.tasks;
create policy "tasks_owner_select" on public.tasks
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "tasks_owner_insert" on public.tasks;
create policy "tasks_owner_insert" on public.tasks
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "tasks_owner_update" on public.tasks;
create policy "tasks_owner_update" on public.tasks
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "tasks_owner_delete" on public.tasks;
create policy "tasks_owner_delete" on public.tasks
  for delete to authenticated
  using (user_id = auth.uid());

-- ========== STORAGE: buckets and policies ==========
-- Create buckets used: avatars, group-covers
insert into storage.buckets (id, name, public)
values ('avatars','avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('group-covers','group-covers', true)
on conflict (id) do nothing;

-- Storage policies for avatars
drop policy if exists "avatars_read" on storage.objects;
create policy "avatars_read"
  on storage.objects for select
  to public
  using (bucket_id = 'avatars');

drop policy if exists "avatars_write_own" on storage.objects;
create policy "avatars_write_own"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for group-covers
drop policy if exists "groupcovers_read" on storage.objects;
create policy "groupcovers_read"
  on storage.objects for select
  to public
  using (bucket_id = 'group-covers');

drop policy if exists "groupcovers_write_auth" on storage.objects;
create policy "groupcovers_write_auth"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'group-covers');

drop policy if exists "groupcovers_update_auth" on storage.objects;
create policy "groupcovers_update_auth"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'group-covers')
  with check (bucket_id = 'group-covers');