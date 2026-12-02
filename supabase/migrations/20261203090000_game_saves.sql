create schema if not exists game;

revoke all on schema game from public, anon;
grant usage on schema game to authenticated;

create table game.account_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  generation integer not null default 0 check (generation >= 0)
);

create table game.saves (
  user_id uuid not null references auth.users (id) on delete cascade,
  slot text not null check (slot in ('gostop', 'guess-word', 'sudoku')),
  data jsonb not null check (
    jsonb_typeof(data) = 'object'
    and jsonb_typeof(data->'keys') = 'object'
    and coalesce(data->>'schema', '') = '1'
    and octet_length(data::text) <= 65536
  ),
  version integer not null check (version > 0),
  saved_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, slot)
);

alter table game.account_state enable row level security;
alter table game.saves enable row level security;

revoke all on all tables in schema game from public, anon, authenticated;

create function game.lock_account(expected_user uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner uuid := auth.uid();
  current_generation integer;
begin
  if owner is null or owner is distinct from expected_user then
    raise exception 'owner mismatch' using errcode = 'FD001';
  end if;
  insert into game.account_state (user_id) values (owner) on conflict (user_id) do nothing;
  select generation into current_generation from game.account_state where user_id = owner for update;
  return current_generation;
end;
$$;

create function game.list_saves(expected_user uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  owner uuid := auth.uid();
begin
  if owner is null or owner is distinct from expected_user then
    raise exception 'owner mismatch' using errcode = 'FD001';
  end if;
  return jsonb_build_object(
    'owner', owner,
    'generation', coalesce((select generation from game.account_state where user_id = owner), 0),
    'saves', coalesce((select jsonb_agg(jsonb_build_object(
      'slot', s.slot, 'version', s.version, 'data', s.data, 'saved_at', s.saved_at) order by s.slot)
      from game.saves s where s.user_id = owner), '[]'::jsonb)
  );
end;
$$;

create function game.put_save(
  expected_user uuid,
  expected_generation integer,
  save_slot text,
  expected_version integer,
  save_data jsonb,
  client_saved_at timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_generation integer := game.lock_account(expected_user);
  owner uuid := auth.uid();
  existing game.saves;
  next_version integer;
  stored_at timestamptz := least(coalesce(client_saved_at, now()), now());
begin
  if expected_generation is null or expected_generation is distinct from current_generation then
    raise exception 'stale generation' using errcode = 'FD002';
  end if;
  select * into existing from game.saves where user_id = owner and slot = save_slot;
  if coalesce(existing.version, 0) is distinct from expected_version then
    return jsonb_build_object(
      'ok', false,
      'version', coalesce(existing.version, 0),
      'data', existing.data,
      'saved_at', existing.saved_at
    );
  end if;
  next_version := coalesce(existing.version, 0) + 1;
  insert into game.saves (user_id, slot, data, version, saved_at)
  values (owner, save_slot, save_data, next_version, stored_at)
  on conflict (user_id, slot) do update set
    data = excluded.data,
    version = excluded.version,
    saved_at = excluded.saved_at,
    updated_at = now();
  return jsonb_build_object('ok', true, 'version', next_version, 'saved_at', stored_at);
end;
$$;

create function game.delete_my_data(expected_user uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_generation integer := game.lock_account(expected_user);
  owner uuid := auth.uid();
begin
  delete from game.saves where user_id = owner;
  update game.account_state set generation = current_generation + 1 where user_id = owner;
  return current_generation + 1;
end;
$$;

revoke all on all functions in schema game from public, anon, authenticated;
grant execute on function
  game.list_saves(uuid),
  game.put_save(uuid, integer, text, integer, jsonb, timestamptz),
  game.delete_my_data(uuid)
to authenticated;
