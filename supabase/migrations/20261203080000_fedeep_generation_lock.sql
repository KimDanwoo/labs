create or replace function fedeep.require_owner(expected_user uuid, expected_generation integer)
returns uuid
language plpgsql
volatile
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  current_generation integer;
begin
  if current_user_id is null or current_user_id is distinct from expected_user then
    raise exception 'owner mismatch' using errcode = 'FD001';
  end if;
  insert into fedeep.account_state (user_id) values (current_user_id) on conflict (user_id) do nothing;
  select generation into current_generation from fedeep.account_state where user_id = current_user_id for update;
  if expected_generation is not null and expected_generation is distinct from current_generation then
    raise exception 'stale generation' using errcode = 'FD002';
  end if;
  return current_user_id;
end;
$$;

create or replace function fedeep.delete_my_data()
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
  insert into fedeep.account_state (user_id, generation) values (owner, 0) on conflict (user_id) do nothing;
  perform 1 from fedeep.account_state where user_id = owner for update;
  delete from fedeep.question_records where user_id = owner;
  delete from fedeep.study_activity where user_id = owner;
  delete from fedeep.bookmarks where user_id = owner;
  delete from fedeep.custom_sets where user_id = owner;
  update fedeep.account_state set generation = generation + 1 where user_id = owner
  returning generation into next_generation;
  return next_generation;
end;
$$;
