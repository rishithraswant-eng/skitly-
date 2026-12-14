-- Apply after 202612140001_core.sql. Allows verified users to queue only
-- their own deadline emails. Recipients are resolved by the worker, not input.
begin;
create or replace function public.create_deadline_reminder(
  p_event_key text,p_event_name text,p_official_url text,p_deadline_at timestamptz,
  p_source_url text,p_checked_at timestamptz,p_lead_hours smallint
) returns public.deadline_reminders
language plpgsql security definer set search_path='' as $$
declare
  owner_id uuid := auth.uid();
  queued public.deadline_reminders;
begin
  if owner_id is null then raise exception 'Sign in to continue.'; end if;
  if not exists(select 1 from auth.users where id=owner_id and email_confirmed_at is not null) then
    raise exception 'A verified email is required.';
  end if;
  if not exists(select 1 from public.notification_preferences where user_id=owner_id and deadline_email_enabled) then
    raise exception 'Enable deadline emails in your profile first.';
  end if;
  if p_lead_hours not in (1,2,6,12,24,48,72,168) then raise exception 'Unsupported reminder time.'; end if;
  if p_deadline_at-p_lead_hours*interval '1 hour'<=now() then raise exception 'That reminder time has passed.'; end if;
  if p_checked_at<now()-interval '24 hours' or p_checked_at>now()+interval '5 minutes' then
    raise exception 'Refresh the published deadline before adding a reminder.';
  end if;
  -- Serialize creations for this owner, including concurrent requests.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner_id::text,0));
  select * into queued from public.deadline_reminders
    where user_id=owner_id and event_key=p_event_key and lead_hours=p_lead_hours;
  if found and queued.status in ('pending','processing','sent') then return queued; end if;
  if (select count(*) from public.deadline_reminders where user_id=owner_id and status in ('pending','processing'))>=30 then
    raise exception 'You already have 30 active reminders.';
  end if;
  insert into public.deadline_reminders(user_id,event_key,event_name,official_url,deadline_at,
    deadline_source_url,deadline_checked_at,lead_hours,scheduled_for)
  values(owner_id,p_event_key,p_event_name,p_official_url,p_deadline_at,p_source_url,p_checked_at,
    p_lead_hours,p_deadline_at-p_lead_hours*interval '1 hour')
  on conflict(user_id,event_key,lead_hours) do update
    set event_name=excluded.event_name,official_url=excluded.official_url,
        deadline_source_url=excluded.deadline_source_url,deadline_at=excluded.deadline_at,scheduled_for=excluded.scheduled_for,
        deadline_checked_at=excluded.deadline_checked_at,status='pending',attempts=0,last_error=null
  returning * into queued;
  return queued;
end;
$$;
revoke all on function public.create_deadline_reminder(text,text,text,timestamptz,text,timestamptz,smallint) from public,anon;
grant execute on function public.create_deadline_reminder(text,text,text,timestamptz,text,timestamptz,smallint) to authenticated;
commit;
