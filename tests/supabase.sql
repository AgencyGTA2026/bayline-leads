-- Run the entire file in the dedicated project's SQL Editor after supabase.sql.
-- Checks permissions and exercises the RPC using synthetic data only.
begin;

do $$
declare
  client_role text;
  target regclass;
begin
  foreach target in array array['public.waitlist'::regclass, 'public.activity'::regclass] loop
    if not (select relrowsecurity from pg_class where oid = target) then
      raise exception 'Row level security is off for %', target;
    end if;
    if has_table_privilege('service_role', target, 'DELETE, TRUNCATE') then
      raise exception 'Unexpected service role privileges on %', target;
    end if;
    foreach client_role in array array['anon','authenticated'] loop
      if has_table_privilege(client_role, target, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE')
         or has_any_column_privilege(client_role, target, 'SELECT, INSERT, UPDATE')
         or has_function_privilege(client_role, 'public.bayline_interest(jsonb)', 'EXECUTE') then
        raise exception 'Unexpected access for % to % or the write function', client_role, target;
      end if;
    end loop;
  end loop;
end;
$$;

set local role service_role;
do $$
declare
  original uuid := gen_random_uuid();
  duplicate uuid := gen_random_uuid();
  address text := original::text || '@example.com';
  channel text := 'qa_' || replace(original::text, '-', '');
  kind text;
begin
  perform public.bayline_interest(jsonb_build_object(
    'action','signup','email',address,'source',channel,'token',original));
  perform public.bayline_interest(jsonb_build_object(
    'action','signup','email',address,'source','other','token',duplicate));
  perform public.bayline_interest(jsonb_build_object(
    'action','survey','trade','Wrong','pilot','unsure','token',duplicate));

  if (select count(*) from public.waitlist where email=address) <> 1 or not exists (
    select 1 from public.waitlist where email=address and source=channel and signed_up_utc is not null
      and edit_id=original and trade is null and pilot_79_cad is null
  ) then raise exception 'Signup, attribution or duplicate check failed'; end if;

  perform public.bayline_interest(jsonb_build_object(
    'action','survey','trade','Grading','pilot','interested','token',original));
  perform public.bayline_interest(jsonb_build_object(
    'action','survey','trade','Wrong','pilot','free_only','token',original));
  if not exists (
    select 1 from public.waitlist where email=address and source=channel
      and trade='Grading' and pilot_79_cad='interested' and edit_id is null
  ) then raise exception 'One-time survey check failed'; end if;

  foreach kind in array array['visit','sample','pdf','pdf'] loop
    perform public.bayline_interest(jsonb_build_object('action',kind,'source',channel));
  end loop;
  if (select count(*) from public.activity where source=channel
       and day=(now() at time zone 'utc')::date
       and ((event in ('visit','sample') and count=1) or (event='pdf' and count=2))) <> 3
  then raise exception 'Referral counts failed'; end if;
end;
$$;

rollback;
select 'Passed. Synthetic writes rolled back.' as result;
