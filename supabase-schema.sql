-- ============================================
-- ASIET Campus Jobs — Database Schema
-- Run this in Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste & Run
-- ============================================

-- 1. PROFILES TABLE
-- Extends auth.users with app-specific data
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  role text not null check (role in ('student', 'host')),
  department text not null default '',
  phone text default '',
  bio text default '',
  avatar_url text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. JOBS TABLE
create table public.jobs (
  id uuid default gen_random_uuid() primary key,
  host_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text not null,
  category text not null check (category in ('document_work', 'lab_maintenance', 'event_volunteer', 'tutoring', 'office_work', 'research_assistant', 'other')),
  pay_amount numeric default 0,
  pay_type text not null check (pay_type in ('fixed', 'hourly', 'volunteer')),
  duration text not null default '',
  location text not null default '',
  slots integer not null default 1,
  slots_filled integer not null default 0,
  status text not null default 'open' check (status in ('open', 'in_progress', 'completed', 'closed')),
  deadline timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. APPLICATIONS TABLE
create table public.applications (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.jobs(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  message text default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(job_id, student_id)
);

-- 4. NOTIFICATIONS TABLE
create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  message text not null,
  type text not null default 'general',
  read boolean default false,
  link text default '',
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.notifications enable row level security;

-- PROFILES policies
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- JOBS policies
create policy "Jobs are viewable by everyone"
  on public.jobs for select
  using (true);

create policy "Hosts can create jobs"
  on public.jobs for insert
  with check (auth.uid() = host_id);

create policy "Hosts can update their own jobs"
  on public.jobs for update
  using (auth.uid() = host_id);

create policy "Hosts can delete their own jobs"
  on public.jobs for delete
  using (auth.uid() = host_id);

-- APPLICATIONS policies
create policy "Students can view their own applications"
  on public.applications for select
  using (
    auth.uid() = student_id
    or
    exists (
      select 1 from public.jobs
      where jobs.id = applications.job_id
      and jobs.host_id = auth.uid()
    )
  );

create policy "Students can create applications"
  on public.applications for insert
  with check (auth.uid() = student_id);

create policy "Hosts can update application status"
  on public.applications for update
  using (
    exists (
      select 1 from public.jobs
      where jobs.id = applications.job_id
      and jobs.host_id = auth.uid()
    )
  );

create policy "Students can delete their pending applications"
  on public.applications for delete
  using (auth.uid() = student_id and status = 'pending');

-- NOTIFICATIONS policies
create policy "Users can view their own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "Users can update their own notifications"
  on public.notifications for update
  using (auth.uid() = user_id);

create policy "Anyone can create notifications"
  on public.notifications for insert
  with check (true);

-- ============================================
-- TRIGGERS
-- ============================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role, department)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    coalesce(new.raw_user_meta_data->>'department', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_profiles_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

create trigger on_jobs_updated
  before update on public.jobs
  for each row execute procedure public.handle_updated_at();

create trigger on_applications_updated
  before update on public.applications
  for each row execute procedure public.handle_updated_at();

-- ============================================
-- INDEXES for performance
-- ============================================
create index idx_jobs_host_id on public.jobs(host_id);
create index idx_jobs_status on public.jobs(status);
create index idx_jobs_category on public.jobs(category);
create index idx_applications_job_id on public.applications(job_id);
create index idx_applications_student_id on public.applications(student_id);
create index idx_applications_status on public.applications(status);
create index idx_notifications_user_id on public.notifications(user_id);
create index idx_notifications_read on public.notifications(read);
