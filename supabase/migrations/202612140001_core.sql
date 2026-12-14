-- SKITLY account and planning foundation. Apply once to the selected project.
-- Private user data is protected by ownership-based row-level security.
begin;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (length(full_name) <= 200),
  preferred_name text check (length(preferred_name) <= 100),
  phone text check (length(phone) <= 40),
  institution text check (length(institution) <= 200),
  degree text check (length(degree) <= 120),
  branch text check (length(branch) <= 120),
  study_year smallint check (study_year between 1 and 8),
  graduation_year smallint check (graduation_year between 2000 and 2100),
  country text check (length(country) <= 100),
  city text check (length(city) <= 150),
  timezone text not null default 'Asia/Kolkata' check (length(timezone) <= 80),
  age_eligibility text check (age_eligibility in ('under_18','18_or_over','prefer_not_to_say')),
  bio text check (length(bio) <= 3000),
  experience_level text check (experience_level in ('first_hackathon','beginner','intermediate','experienced')),
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  languages text[] not null default '{}',
  github_url text check (github_url is null or github_url ~ '^https://'),
  linkedin_url text check (linkedin_url is null or linkedin_url ~ '^https://'),
  portfolio_url text check (portfolio_url is null or portfolio_url ~ '^https://'),
  resume_path text,
  preferred_team_size smallint not null default 1 check (preferred_team_size between 1 and 20),
  team_name text check (length(team_name) <= 120),
  team_role text check (length(team_role) <= 120),
  projects jsonb not null default '[]' check (jsonb_typeof(projects) = 'array'),
  application_answers jsonb not null default '{}' check (jsonb_typeof(application_answers) = 'object'),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (length(event_key) between 1 and 200),
  event_snapshot jsonb not null check (jsonb_typeof(event_snapshot) = 'object'),
  personal_notes text check (length(personal_notes) <= 5000),
  created_at timestamptz not null default now(),
  unique (user_id,event_key)
);

create table if not exists public.application_kits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (length(event_key) between 1 and 200),
  event_name text not null check (length(event_name) between 1 and 500),
  official_url text not null check (official_url ~ '^https://'),
  status text not null default 'preparing'
    check (status in ('preparing','ready','opened','submitted','withdrawn')),
  checklist jsonb not null default '[]' check (jsonb_typeof(checklist) = 'array'),
  answers jsonb not null default '{}' check (jsonb_typeof(answers) = 'object'),
  submission_reported_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id,event_key)
);

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  deadline_email_enabled boolean not null default false,
  lead_hours smallint[] not null default '{24,2}',
  updated_at timestamptz not null default now(),
  check (lead_hours <@ array[1,2,6,12,24,48,72,168]::smallint[])
);

create table if not exists public.deadline_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null check (length(event_key) between 1 and 200),
  event_name text not null check (length(event_name) between 1 and 500),
  official_url text not null check (official_url ~ '^https://'),
  deadline_at timestamptz not null,
  deadline_source_url text not null check (deadline_source_url ~ '^https://'),
  deadline_checked_at timestamptz not null,
  lead_hours smallint not null check (lead_hours in (1,2,6,12,24,48,72,168)),
  scheduled_for timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending','processing','sent','failed','cancelled')),
  attempts smallint not null default 0 check (attempts between 0 and 3),
  locked_until timestamptz,
  sent_at timestamptz,
  provider_message_id text,
  last_error text,
  created_at timestamptz not null default now(),
  unique (user_id,event_key,lead_hours),
  check (scheduled_for = deadline_at - lead_hours * interval '1 hour')
);

create index if not exists deadline_reminders_due_idx
  on public.deadline_reminders (scheduled_for)
  where status in ('pending','processing');

create table if not exists public.travel_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  origin_label text not null check (length(origin_label) <= 250),
  destination_label text not null check (length(destination_label) <= 500),
  arrive_by timestamptz,
  party_size smallint not null default 1 check (party_size between 1 and 20),
  currency text not null default 'INR' check (length(currency) = 3),
  selected_option jsonb not null default '{}' check (jsonb_typeof(selected_option) = 'object'),
  estimated_total numeric(12,2) check (estimated_total >= 0),
  unknown_costs text[] not null default '{}',
  provider text,
  retrieved_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.saved_events enable row level security;
alter table public.application_kits enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.deadline_reminders enable row level security;
alter table public.travel_plans enable row level security;

create policy profiles_owner_select on public.profiles for select to authenticated using ((select auth.uid())=id);
create policy profiles_owner_insert on public.profiles for insert to authenticated with check ((select auth.uid())=id);
create policy profiles_owner_update on public.profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
create policy profiles_owner_delete on public.profiles for delete to authenticated using ((select auth.uid())=id);

create policy saved_events_owner on public.saved_events for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy application_kits_owner on public.application_kits for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy notification_preferences_owner on public.notification_preferences for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy travel_plans_owner on public.travel_plans for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy reminders_owner_select on public.deadline_reminders for select to authenticated using ((select auth.uid())=user_id);
create policy reminders_owner_cancel on public.deadline_reminders for update to authenticated
  using ((select auth.uid())=user_id and status in ('pending','failed'))
  with check ((select auth.uid())=user_id and status='cancelled');

revoke all on public.profiles,public.saved_events,public.application_kits,public.notification_preferences,public.deadline_reminders,public.travel_plans from anon;
revoke all on public.deadline_reminders from authenticated;
grant select,insert,update,delete on public.profiles,public.saved_events,public.application_kits,public.notification_preferences,public.travel_plans to authenticated;
grant select on public.deadline_reminders to authenticated;
grant update(status) on public.deadline_reminders to authenticated;
grant all on public.profiles,public.saved_events,public.application_kits,public.notification_preferences,public.deadline_reminders,public.travel_plans to service_role;

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path=public as $$
begin new.updated_at=now(); return new; end;
$$;
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger kits_updated before update on public.application_kits for each row execute function public.set_updated_at();
create trigger preferences_updated before update on public.notification_preferences for each row execute function public.set_updated_at();

create or replace function public.create_user_profile() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.profiles(id,full_name)
  values(new.id,left(coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name',''),200))
  on conflict(id) do nothing;
  insert into public.notification_preferences(user_id) values(new.id) on conflict(user_id) do nothing;
  return new;
end;
$$;
create trigger skitly_user_created after insert on auth.users
for each row execute function public.create_user_profile();

-- Queue creation is a server operation: the API must verify the user's token,
-- email opt-in, source deadline and requested lead time before inserting.
-- Only the email worker may claim jobs; no recipient address is client-supplied.
create or replace function public.claim_due_reminders(batch_size integer default 25)
returns setof public.deadline_reminders
language sql security definer set search_path='' as $$
  update public.deadline_reminders r
  set status='processing',attempts=r.attempts+1,locked_until=now()+interval '10 minutes'
  where r.id in (
    select q.id from public.deadline_reminders q
    join public.notification_preferences p on p.user_id=q.user_id
    join auth.users u on u.id=q.user_id
    where p.deadline_email_enabled=true
      and u.email_confirmed_at is not null
      and q.scheduled_for<=now() and q.deadline_at>now()
      and q.attempts<3
      and (q.status='pending' or (q.status='processing' and q.locked_until<now()))
    order by q.scheduled_for
    limit least(greatest(batch_size,1),100)
    for update of q skip locked
  ) returning r.*;
$$;
revoke all on function public.claim_due_reminders(integer) from public,anon,authenticated;
grant execute on function public.claim_due_reminders(integer) to service_role;
revoke all on function public.create_user_profile() from public,anon,authenticated;

-- Private resumes: use <auth.uid()>/<random-file-name>.pdf object paths.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('resumes','resumes',false,5242880,array['application/pdf'])
on conflict(id) do nothing;
create policy resume_owner_select on storage.objects for select to authenticated
  using(bucket_id='resumes' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy resume_owner_insert on storage.objects for insert to authenticated
  with check(bucket_id='resumes' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy resume_owner_update on storage.objects for update to authenticated
  using(bucket_id='resumes' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check(bucket_id='resumes' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy resume_owner_delete on storage.objects for delete to authenticated
  using(bucket_id='resumes' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
