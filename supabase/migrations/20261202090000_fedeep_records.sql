create schema if not exists fedeep;

revoke all on schema fedeep from public, anon;
grant usage on schema fedeep to authenticated;

create table fedeep.account_state (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  generation integer not null default 0 check (generation >= 0)
);

create table fedeep.question_records (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null check (char_length(question_id) between 1 and 64),
  is_known boolean not null,
  recheck_count integer not null default 0 check (recheck_count between 0 and 1000),
  next_check date,
  last_reviewed timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id),
  check (is_known or (next_check is null and recheck_count = 0)),
  check (not is_known or next_check is not null)
);

create table fedeep.study_activity (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  question_id text not null check (char_length(question_id) between 1 and 64),
  primary key (user_id, day, question_id)
);

create table fedeep.bookmarks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null check (char_length(question_id) between 1 and 64),
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

create table fedeep.custom_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 30),
  question_ids text[] not null check (cardinality(question_ids) between 1 and 300),
  updated_at timestamptz not null default now()
);

create index custom_sets_user_id_idx on fedeep.custom_sets (user_id);

create table fedeep.imports (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  import_id uuid not null,
  imported_at timestamptz not null default now(),
  primary key (user_id, import_id)
);

create function fedeep.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger question_records_touch before update on fedeep.question_records
  for each row execute function fedeep.touch_updated_at();
create trigger custom_sets_touch before update on fedeep.custom_sets
  for each row execute function fedeep.touch_updated_at();

alter table fedeep.account_state enable row level security;
alter table fedeep.question_records enable row level security;
alter table fedeep.study_activity enable row level security;
alter table fedeep.bookmarks enable row level security;
alter table fedeep.custom_sets enable row level security;
alter table fedeep.imports enable row level security;

create policy own_rows on fedeep.account_state for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_rows on fedeep.question_records for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_rows on fedeep.study_activity for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_rows on fedeep.bookmarks for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_rows on fedeep.custom_sets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_rows on fedeep.imports for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on all tables in schema fedeep from public, anon, authenticated;
grant select, insert, update, delete on all tables in schema fedeep to authenticated;

create function fedeep.require_owner(expected_user uuid, expected_generation integer)
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  current_generation integer;
begin
  if current_user_id is null or current_user_id is distinct from expected_user then
    raise exception 'owner mismatch' using errcode = 'FD001';
  end if;
  select coalesce(max(generation), 0) into current_generation from fedeep.account_state where user_id = current_user_id;
  if expected_generation is not null and expected_generation is distinct from current_generation then
    raise exception 'stale generation' using errcode = 'FD002';
  end if;
  return current_user_id;
end;
$$;

create function fedeep.snapshot()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'generation', coalesce((select generation from fedeep.account_state where user_id = (select auth.uid())), 0),
    'records', coalesce((select jsonb_agg(jsonb_build_object(
      'question_id', r.question_id, 'is_known', r.is_known, 'recheck_count', r.recheck_count,
      'next_check', r.next_check, 'last_reviewed', r.last_reviewed) order by r.question_id)
      from fedeep.question_records r where r.user_id = (select auth.uid())), '[]'::jsonb),
    'activity', coalesce((select jsonb_agg(jsonb_build_object('day', a.day, 'question_id', a.question_id) order by a.day, a.question_id)
      from fedeep.study_activity a where a.user_id = (select auth.uid())), '[]'::jsonb),
    'bookmarks', coalesce((select jsonb_agg(b.question_id order by b.created_at, b.question_id)
      from fedeep.bookmarks b where b.user_id = (select auth.uid())), '[]'::jsonb),
    'sets', coalesce((select jsonb_agg(jsonb_build_object(
      'id', s.id, 'name', s.name, 'question_ids', s.question_ids, 'updated_at', s.updated_at) order by s.updated_at desc, s.id)
      from fedeep.custom_sets s where s.user_id = (select auth.uid())), '[]'::jsonb)
  );
$$;

create function fedeep.put_record(
  expected_user uuid,
  expected_generation integer,
  record_question_id text,
  record_is_known boolean,
  record_recheck_count integer,
  record_next_check date,
  record_last_reviewed timestamptz,
  activity_day date
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  owner uuid := fedeep.require_owner(expected_user, expected_generation);
begin
  insert into fedeep.question_records (user_id, question_id, is_known, recheck_count, next_check, last_reviewed)
  values (owner, record_question_id, record_is_known, record_recheck_count, record_next_check, least(record_last_reviewed, now()))
  on conflict (user_id, question_id) do update set
    is_known = excluded.is_known,
    recheck_count = excluded.recheck_count,
    next_check = excluded.next_check,
    last_reviewed = excluded.last_reviewed
  where fedeep.question_records.last_reviewed <= excluded.last_reviewed;

  if activity_day is not null then
    insert into fedeep.study_activity (user_id, day, question_id)
    values (owner, activity_day, record_question_id)
    on conflict do nothing;
  end if;
end;
$$;

create function fedeep.set_bookmark(expected_user uuid, expected_generation integer, bookmark_question_id text, is_on boolean)
returns void
language plpgsql
set search_path = ''
as $$
declare
  owner uuid := fedeep.require_owner(expected_user, expected_generation);
begin
  if is_on then
    insert into fedeep.bookmarks (user_id, question_id) values (owner, bookmark_question_id) on conflict do nothing;
  else
    delete from fedeep.bookmarks where user_id = owner and question_id = bookmark_question_id;
  end if;
end;
$$;

create function fedeep.put_custom_set(expected_user uuid, expected_generation integer, set_id uuid, set_name text, set_question_ids text[])
returns void
language plpgsql
set search_path = ''
as $$
declare
  owner uuid := fedeep.require_owner(expected_user, expected_generation);
begin
  insert into fedeep.custom_sets (id, user_id, name, question_ids)
  values (set_id, owner, btrim(set_name), set_question_ids)
  on conflict (id) do update set name = excluded.name, question_ids = excluded.question_ids
  where fedeep.custom_sets.user_id = owner;
end;
$$;

create function fedeep.delete_custom_set(expected_user uuid, expected_generation integer, set_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  owner uuid := fedeep.require_owner(expected_user, expected_generation);
begin
  delete from fedeep.custom_sets where user_id = owner and id = set_id;
end;
$$;

create function fedeep.import_local(expected_user uuid, import_key uuid, payload jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  owner uuid := auth.uid();
begin
  if owner is null or owner is distinct from expected_user then
    raise exception 'owner mismatch' using errcode = 'FD001';
  end if;
  if jsonb_typeof(payload) is distinct from 'object' then
    raise exception 'invalid payload' using errcode = '22023';
  end if;
  if exists (select 1 from fedeep.imports where user_id = owner and import_id = import_key) then
    return;
  end if;
  if jsonb_array_length(coalesce(payload->'records', '[]'::jsonb)) > 5000
    or jsonb_array_length(coalesce(payload->'activity', '[]'::jsonb)) > 50000
    or jsonb_array_length(coalesce(payload->'bookmarks', '[]'::jsonb)) > 5000
    or jsonb_array_length(coalesce(payload->'sets', '[]'::jsonb)) > 200 then
    raise exception 'payload too large' using errcode = '22023';
  end if;

  insert into fedeep.question_records (user_id, question_id, is_known, recheck_count, next_check, last_reviewed)
  select distinct on (r.question_id) owner, r.question_id, r.is_known, r.recheck_count, r.next_check, least(r.last_reviewed, now())
  from jsonb_to_recordset(coalesce(payload->'records', '[]'::jsonb))
    as r(question_id text, is_known boolean, recheck_count integer, next_check date, last_reviewed timestamptz)
  where char_length(r.question_id) between 1 and 64
    and r.is_known is not null
    and r.last_reviewed is not null
    and r.recheck_count between 0 and 1000
    and ((r.is_known and r.next_check is not null) or (not r.is_known and r.next_check is null and r.recheck_count = 0))
  order by r.question_id, r.last_reviewed desc
  on conflict (user_id, question_id) do update set
    is_known = excluded.is_known,
    recheck_count = excluded.recheck_count,
    next_check = excluded.next_check,
    last_reviewed = excluded.last_reviewed
  where fedeep.question_records.last_reviewed < excluded.last_reviewed;

  insert into fedeep.study_activity (user_id, day, question_id)
  select owner, a.day, a.question_id
  from jsonb_to_recordset(coalesce(payload->'activity', '[]'::jsonb)) as a(day date, question_id text)
  where a.day is not null and char_length(a.question_id) between 1 and 64
  on conflict do nothing;

  insert into fedeep.bookmarks (user_id, question_id)
  select owner, b.value
  from jsonb_array_elements_text(coalesce(payload->'bookmarks', '[]'::jsonb)) as b(value)
  where char_length(b.value) between 1 and 64
  on conflict do nothing;

  insert into fedeep.custom_sets (user_id, name, question_ids)
  select owner, btrim(s.name), s.question_ids
  from jsonb_to_recordset(coalesce(payload->'sets', '[]'::jsonb)) as s(name text, question_ids text[])
  where char_length(btrim(s.name)) between 1 and 30
    and cardinality(s.question_ids) between 1 and 300
    and not exists (
      select 1 from fedeep.custom_sets existing
      where existing.user_id = owner and existing.name = btrim(s.name) and existing.question_ids = s.question_ids
    );

  insert into fedeep.imports (user_id, import_id) values (owner, import_key);
end;
$$;

create function fedeep.delete_my_data()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  owner uuid := auth.uid();
  next_generation integer;
begin
  if owner is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  delete from fedeep.question_records where user_id = owner;
  delete from fedeep.study_activity where user_id = owner;
  delete from fedeep.bookmarks where user_id = owner;
  delete from fedeep.custom_sets where user_id = owner;
  insert into fedeep.account_state (user_id, generation) values (owner, 1)
  on conflict (user_id) do update set generation = fedeep.account_state.generation + 1
  returning generation into next_generation;
  return next_generation;
end;
$$;

revoke all on all functions in schema fedeep from public, anon, authenticated;
grant execute on function
  fedeep.require_owner(uuid, integer),
  fedeep.snapshot(),
  fedeep.put_record(uuid, integer, text, boolean, integer, date, timestamptz, date),
  fedeep.set_bookmark(uuid, integer, text, boolean),
  fedeep.put_custom_set(uuid, integer, uuid, text, text[]),
  fedeep.delete_custom_set(uuid, integer, uuid),
  fedeep.import_local(uuid, uuid, jsonb),
  fedeep.delete_my_data()
to authenticated;
