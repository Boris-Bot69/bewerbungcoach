-- ============================================================
-- BewerbungsArena — Supabase Database Schema
-- ============================================================
-- Run this in Supabase SQL Editor or via `supabase db push`

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. PROFILES (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text not null,
  role text not null default '',           -- "Full-Stack Dev", "UX Designer", etc.
  level text not null default '',          -- "M.Sc. Informatik", "B.Sc. BWL"
  university text default '',
  country_flag text default '🇩🇪',
  motto text default '',
  badge text default 'Newcomer',
  avatar_url text,

  -- FIFA card colors (user picks or auto-assigned)
  card_color1 text default '#6366F1',
  card_color2 text default '#4F46E5',
  card_accent text default '#A78BFA',

  -- Stats (0-99, updated by triggers)
  stat_coding int default 50 check (stat_coding between 0 and 99),
  stat_projects int default 50 check (stat_projects between 0 and 99),
  stat_experience int default 50 check (stat_experience between 0 and 99),
  stat_networking int default 50 check (stat_networking between 0 and 99),
  stat_resilience int default 50 check (stat_resilience between 0 and 99),
  stat_interviews int default 50 check (stat_interviews between 0 and 99),

  -- Computed overall (average of stats, updated by trigger)
  overall int generated always as (
    (stat_coding + stat_projects + stat_experience + stat_networking + stat_resilience + stat_interviews) / 6
  ) stored,

  -- Gamification
  xp int default 0,
  streak_days int default 0,
  streak_last_date date,
  longest_streak int default 0,

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ============================================================
-- 2. APPLICATIONS (Bewerbungen)
-- ============================================================
create type application_status as enum (
  'sent',           -- Bewerbung verschickt
  'rejected',       -- Absage erhalten
  'interview',      -- Zum Gespräch eingeladen
  'post_interview_rejected',  -- Nach Gespräch abgelehnt
  'offer',          -- Angebot erhalten
  'accepted'        -- Angebot angenommen
);

create table public.applications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  company text not null,
  role text not null,
  status application_status default 'sent',
  applied_at date default current_date,
  response_at date,
  feedback text,                    -- extracted from rejection email
  rejection_reason text,            -- categorized: "experience", "skills", "culture", etc.
  notes text,
  url text,                         -- link to job posting

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_applications_user on public.applications(user_id);
create index idx_applications_status on public.applications(user_id, status);


-- ============================================================
-- 3. PROJECTS (Portfolio-Projekte zum Skill-Boosting)
-- ============================================================
create type project_status as enum ('not_started', 'in_progress', 'completed');

create table public.user_projects (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  skills text[] default '{}',
  status project_status default 'not_started',
  github_url text,
  live_url text,
  xp_earned int default 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now()
);

create index idx_projects_user on public.user_projects(user_id);


-- ============================================================
-- 4. CHAT MESSAGES (Realtime Community Chat)
-- ============================================================
create table public.chat_messages (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  channel text not null default 'allgemein',
  content text not null check (char_length(content) <= 2000),
  created_at timestamptz default now()
);

create index idx_chat_channel on public.chat_messages(channel, created_at desc);
create index idx_chat_user on public.chat_messages(user_id);

-- ============================================================
-- 5. CHAT REACTIONS
-- ============================================================
create table public.chat_reactions (
  id uuid default uuid_generate_v4() primary key,
  message_id uuid references public.chat_messages(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  emoji text not null check (char_length(emoji) <= 10),
  created_at timestamptz default now(),
  unique(message_id, user_id, emoji)
);

create index idx_reactions_message on public.chat_reactions(message_id);


-- ============================================================
-- 6. ACTIVITY LOG (for Community Feed)
-- ============================================================
create type activity_type as enum (
  'application_sent',
  'rejection_received',
  'interview_scheduled',
  'offer_received',
  'project_started',
  'project_completed',
  'streak_milestone',
  'xp_milestone'
);

create table public.activities (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type activity_type not null,
  data jsonb default '{}',          -- flexible payload
  created_at timestamptz default now()
);

create index idx_activities_recent on public.activities(created_at desc);
create index idx_activities_user on public.activities(user_id);


-- ============================================================
-- 7. PROMPT TEMPLATES (Admin-curated project prompts)
-- ============================================================
create table public.prompt_templates (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  skills text[] default '{}',
  difficulty text default 'Mittel',
  duration text default '2 Wochen',
  xp_reward int default 100,
  prompt_text text not null,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);


-- ============================================================
-- 8. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Profiles: public read, own write
alter table public.profiles enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Applications: only own data
alter table public.applications enable row level security;

create policy "Users can view own applications"
  on public.applications for select using (auth.uid() = user_id);

create policy "Users can insert own applications"
  on public.applications for insert with check (auth.uid() = user_id);

create policy "Users can update own applications"
  on public.applications for update using (auth.uid() = user_id);

create policy "Users can delete own applications"
  on public.applications for delete using (auth.uid() = user_id);

-- Projects: only own data
alter table public.user_projects enable row level security;

create policy "Users can view own projects"
  on public.user_projects for select using (auth.uid() = user_id);

create policy "Users can manage own projects"
  on public.user_projects for all using (auth.uid() = user_id);

-- Chat: public read, own write
alter table public.chat_messages enable row level security;

create policy "Chat messages are publicly readable"
  on public.chat_messages for select using (true);

create policy "Users can send messages"
  on public.chat_messages for insert with check (auth.uid() = user_id);

create policy "Users can delete own messages"
  on public.chat_messages for delete using (auth.uid() = user_id);

-- Reactions: public read, own write
alter table public.chat_reactions enable row level security;

create policy "Reactions are publicly readable"
  on public.chat_reactions for select using (true);

create policy "Users can add reactions"
  on public.chat_reactions for insert with check (auth.uid() = user_id);

create policy "Users can remove own reactions"
  on public.chat_reactions for delete using (auth.uid() = user_id);

-- Activities: public read, system write
alter table public.activities enable row level security;

create policy "Activities are publicly readable"
  on public.activities for select using (true);

create policy "Users can create own activities"
  on public.activities for insert with check (auth.uid() = user_id);

-- Prompts: public read
alter table public.prompt_templates enable row level security;

create policy "Prompts are publicly readable"
  on public.prompt_templates for select using (is_active = true);


-- ============================================================
-- 9. REALTIME (enable for chat)
-- ============================================================
alter publication supabase_realtime add table public.chat_messages;
alter publication supabase_realtime add table public.chat_reactions;
alter publication supabase_realtime add table public.activities;


-- ============================================================
-- 10. FUNCTIONS & TRIGGERS
-- ============================================================

-- Update streak when user logs activity
create or replace function public.update_streak()
returns trigger as $$
declare
  profile_rec record;
begin
  select * into profile_rec from public.profiles where id = new.user_id;

  if profile_rec.streak_last_date = current_date then
    -- Already logged today, no change
    return new;
  elsif profile_rec.streak_last_date = current_date - 1 then
    -- Consecutive day
    update public.profiles set
      streak_days = streak_days + 1,
      streak_last_date = current_date,
      longest_streak = greatest(longest_streak, streak_days + 1),
      updated_at = now()
    where id = new.user_id;
  else
    -- Streak broken, reset
    update public.profiles set
      streak_days = 1,
      streak_last_date = current_date,
      updated_at = now()
    where id = new.user_id;
  end if;

  return new;
end;
$$ language plpgsql security definer;

create trigger on_application_created
  after insert on public.applications
  for each row execute function public.update_streak();

-- Auto-log activity when application status changes
create or replace function public.log_application_activity()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    insert into public.activities (user_id, type, data)
    values (new.user_id, 'application_sent', jsonb_build_object('company', new.company, 'role', new.role));
  elsif TG_OP = 'UPDATE' and old.status != new.status then
    case new.status
      when 'rejected' then
        insert into public.activities (user_id, type, data)
        values (new.user_id, 'rejection_received', jsonb_build_object('company', new.company));
      when 'interview' then
        insert into public.activities (user_id, type, data)
        values (new.user_id, 'interview_scheduled', jsonb_build_object('company', new.company));
      when 'offer' then
        insert into public.activities (user_id, type, data)
        values (new.user_id, 'offer_received', jsonb_build_object('company', new.company));
      else null;
    end case;

    -- Boost resilience stat on rejection
    if new.status = 'rejected' then
      update public.profiles set
        stat_resilience = least(stat_resilience + 1, 99),
        xp = xp + 5,
        updated_at = now()
      where id = new.user_id;
    end if;

    -- Boost interview stat on interview
    if new.status = 'interview' then
      update public.profiles set
        stat_interviews = least(stat_interviews + 3, 99),
        xp = xp + 20,
        updated_at = now()
      where id = new.user_id;
    end if;
  end if;

  return new;
end;
$$ language plpgsql security definer;

create trigger on_application_change
  after insert or update on public.applications
  for each row execute function public.log_application_activity();

-- Boost stats when project completed
create or replace function public.on_project_completed()
returns trigger as $$
begin
  if new.status = 'completed' and (old.status is null or old.status != 'completed') then
    update public.profiles set
      stat_projects = least(stat_projects + 5, 99),
      xp = xp + new.xp_earned,
      updated_at = now()
    where id = new.user_id;

    insert into public.activities (user_id, type, data)
    values (new.user_id, 'project_completed', jsonb_build_object('title', new.title, 'xp', new.xp_earned));
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_project_status_change
  after insert or update on public.user_projects
  for each row execute function public.on_project_completed();


-- ============================================================
-- 11. VIEWS (for leaderboard & stats)
-- ============================================================

create or replace view public.leaderboard as
select
  p.id,
  p.username,
  p.display_name,
  p.role,
  p.university,
  p.country_flag,
  p.badge,
  p.overall,
  p.card_color1,
  p.card_color2,
  p.card_accent,
  p.streak_days,
  p.xp,
  p.stat_coding,
  p.stat_projects,
  p.stat_experience,
  p.stat_networking,
  p.stat_resilience,
  p.stat_interviews,
  count(a.id) filter (where true) as total_applications,
  count(a.id) filter (where a.status = 'rejected') as total_rejections,
  count(a.id) filter (where a.status = 'interview') as total_interviews,
  count(a.id) filter (where a.status = 'offer') as total_offers,
  count(a.id) filter (where a.status = 'sent') as total_pending
from public.profiles p
left join public.applications a on a.user_id = p.id
group by p.id
order by count(a.id) desc;
