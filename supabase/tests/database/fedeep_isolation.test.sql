begin;
select plan(13);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a3', 'authenticated', 'authenticated', 'a3@example.com'),
  ('00000000-0000-0000-0000-0000000000b3', 'authenticated', 'authenticated', 'b3@example.com');

insert into fedeep.account_state (user_id, generation) values ('00000000-0000-0000-0000-0000000000b3', 4);
insert into fedeep.question_records (user_id, question_id, is_known, recheck_count, next_check, last_reviewed) values
  ('00000000-0000-0000-0000-0000000000b3', 'q-b', true, 2, '2027-01-01', '2026-12-01T00:00:00Z');
insert into fedeep.study_activity (user_id, day, question_id) values ('00000000-0000-0000-0000-0000000000b3', '2026-12-01', 'q-b');
insert into fedeep.bookmarks (user_id, question_id) values ('00000000-0000-0000-0000-0000000000b3', 'q-b');
insert into fedeep.custom_sets (id, user_id, name, question_ids, updated_at) values
  ('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-0000000000b3', 'B 세트', array['q-b'], '2026-12-01T00:00:00Z');

select is(
  (
    select coalesce(array_agg(format('%s:%s', c.relname, p.privilege) order by c.relname, p.privilege), '{}')
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    cross join unnest(array['INSERT', 'UPDATE', 'DELETE']) as p(privilege)
    where n.nspname = 'fedeep' and c.relkind = 'r' and has_table_privilege('authenticated', c.oid, p.privilege)
  ),
  '{}'::text[],
  'signed-in users have no effective write privilege on any fedeep table'
);
select ok(
  not has_function_privilege('authenticated', 'fedeep.require_owner(uuid, integer)', 'execute'),
  'the owner check is internal and cannot be called directly'
);

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a3", "role": "authenticated"}';

select is(
  fedeep.snapshot(),
  '{"generation": 0, "records": [], "activity": [], "bookmarks": [], "sets": []}'::jsonb,
  'a snapshot holds none of user b data'
);
select lives_ok(
  $$select fedeep.put_custom_set('00000000-0000-0000-0000-0000000000a3', null, '44444444-4444-4444-4444-444444444444', '가로채기', array['q-x'])$$,
  'saving a set with user b set id runs'
);
select lives_ok(
  $$select fedeep.delete_custom_set('00000000-0000-0000-0000-0000000000a3', null, '44444444-4444-4444-4444-444444444444')$$,
  'deleting user b set id runs'
);
select lives_ok(
  $$select fedeep.import_local('00000000-0000-0000-0000-0000000000a3', '55555555-5555-5555-5555-555555555555',
    '{"records":[{"user_id":"00000000-0000-0000-0000-0000000000b3","question_id":"q-b","is_known":false,"recheck_count":0,"next_check":null,"last_reviewed":"2026-12-05T00:00:00Z"}],
      "sets":[{"id":"44444444-4444-4444-4444-444444444444","user_id":"00000000-0000-0000-0000-0000000000b3","name":"덮어쓰기","question_ids":["q-x"]}]}')$$,
  'an import carrying user b ids runs'
);
select is(fedeep.delete_my_data(), 1, 'user a deletes their own data');
reset role;

select is(
  (select row(name, question_ids, updated_at)::text from fedeep.custom_sets where id = '44444444-4444-4444-4444-444444444444'),
  row('B 세트', array['q-b'], '2026-12-01T00:00:00Z'::timestamptz)::text,
  'user b set is unchanged'
);
select is(
  (select row(is_known, recheck_count)::text from fedeep.question_records where user_id = '00000000-0000-0000-0000-0000000000b3'),
  row(true, 2)::text,
  'user b record is unchanged'
);
select is((select count(*)::int from fedeep.study_activity where user_id = '00000000-0000-0000-0000-0000000000b3'), 1, 'user b activity is kept');
select is((select count(*)::int from fedeep.bookmarks where user_id = '00000000-0000-0000-0000-0000000000b3'), 1, 'user b bookmark is kept');
select is((select generation from fedeep.account_state where user_id = '00000000-0000-0000-0000-0000000000b3'), 4, 'user b generation is kept');
select is(
  (select count(*)::int from fedeep.question_records where user_id = '00000000-0000-0000-0000-0000000000a3'),
  0,
  'user a import landed under user a and was deleted with their data'
);

select * from finish();
rollback;
