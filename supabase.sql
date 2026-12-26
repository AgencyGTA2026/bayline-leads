-- Run once in the Supabase SQL Editor in a dedicated project.
begin;
create table if not exists public.waitlist (
  email text primary key, signed_up_utc timestamptz not null default now(),
  source text not null, trade text,
  pilot_79_cad text check (pilot_79_cad in ('interested','unsure','free_only')),
  edit_id uuid unique
);
create table if not exists public.activity (
  day date not null default (now() at time zone 'utc')::date, source text not null,
  event text not null check (event in ('visit','sample','pdf')),
  count bigint not null default 1, primary key(day,source,event)
);
alter table public.waitlist enable row level security;
alter table public.activity enable row level security;
-- Supabase defaults may already grant the service role DELETE and TRUNCATE.
revoke all on public.waitlist, public.activity from public, anon, authenticated, service_role;
grant select, insert, update on public.waitlist, public.activity to service_role;
create or replace function public.bayline_interest(payload jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  case payload->>'action'
    when 'signup' then
      insert into public.waitlist(email, source, edit_id)
        values (payload->>'email', payload->>'source', (payload->>'token')::uuid)
        on conflict (email) do nothing;
    when 'survey' then
      update public.waitlist set trade=payload->>'trade', pilot_79_cad=payload->>'pilot', edit_id=null
        where edit_id=(payload->>'token')::uuid;
    when 'visit','sample','pdf' then
      insert into public.activity as a(source,event) values (payload->>'source',payload->>'action')
        on conflict(day,source,event) do update set count=a.count+1;
    else raise exception 'Unknown action';
  end case;
end;
$$;
revoke execute on function public.bayline_interest(jsonb) from public, anon, authenticated;
grant execute on function public.bayline_interest(jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
