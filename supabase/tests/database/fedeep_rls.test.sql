begin;
select plan(10);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'a@example.com'),
  ('00000000-0000-0000-0000-0000000000b1', 'authenticated', 'authenticated', 'b@example.com');

insert into fedeep.bookmarks (user_id, question_id) values ('00000000-0000-0000-0000-0000000000b1', 'q-b');

select ok(not has_schema_privilege('anon', 'fedeep', 'usage'), 'anon cannot use the fedeep schema');
select ok(not has_table_privilege('authenticated', 'fedeep.bookmarks', 'truncate'), 'signed-in users cannot truncate');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select lives_ok($$insert into fedeep.bookmarks (question_id) values ('q-a')$$, 'user a adds a bookmark for themselves');
select is((select count(*)::int from fedeep.bookmarks), 1, 'user a sees only their own bookmark');
select throws_ok(
  $$insert into fedeep.bookmarks (user_id, question_id) values ('00000000-0000-0000-0000-0000000000b1', 'q-x')$$,
  '42501', null, 'user a cannot write a row for user b'
);
select lives_ok($$update fedeep.bookmarks set question_id = 'q-z' where question_id = 'q-b'$$, 'updating another user row runs');
select lives_ok($$delete from fedeep.bookmarks where question_id = 'q-b'$$, 'deleting another user row runs');
select throws_ok(
  $$update fedeep.bookmarks set user_id = '00000000-0000-0000-0000-0000000000b1' where question_id = 'q-a'$$,
  '42501', null, 'user a cannot hand a row to user b'
);
select throws_ok(
  $$insert into fedeep.custom_sets (name, question_ids) values ('', array['q-1'])$$,
  '23514', null, 'an empty set name is rejected'
);
reset role;

select is(
  (select question_id from fedeep.bookmarks where user_id = '00000000-0000-0000-0000-0000000000b1'),
  'q-b',
  'user b row survived the update and delete attempts'
);

select * from finish();
rollback;
