begin;
select plan(11);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'a@example.com'),
  ('00000000-0000-0000-0000-0000000000b1', 'authenticated', 'authenticated', 'b@example.com');

insert into fedeep.bookmarks (user_id, question_id) values
  ('00000000-0000-0000-0000-0000000000a1', 'q-a'),
  ('00000000-0000-0000-0000-0000000000b1', 'q-b');

select ok(not has_schema_privilege('anon', 'fedeep', 'usage'), 'anon cannot use the fedeep schema');
select ok(not has_table_privilege('authenticated', 'fedeep.bookmarks', 'truncate'), 'signed-in users cannot truncate');
select is(
  (
    select coalesce(array_agg(format('%s:%s', table_name, privilege_type) order by table_name, privilege_type), '{}')
    from information_schema.role_table_grants
    where grantee = 'authenticated' and table_schema = 'fedeep' and privilege_type in ('INSERT', 'UPDATE', 'DELETE')
  ),
  '{}'::text[],
  'signed-in users write fedeep tables only through functions'
);

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}';

select is((select count(*)::int from fedeep.bookmarks), 1, 'user a sees only their own bookmark');
select throws_ok($$insert into fedeep.bookmarks (question_id) values ('q-x')$$, '42501', null, 'a direct insert is refused');
select throws_ok($$update fedeep.bookmarks set question_id = 'q-z'$$, '42501', null, 'a direct update is refused');
select throws_ok($$delete from fedeep.bookmarks$$, '42501', null, 'a direct delete is refused');
select throws_ok($$update fedeep.account_state set generation = 0$$, '42501', null, 'the delete generation cannot be rewound directly');
select lives_ok(
  $$select fedeep.set_bookmark('00000000-0000-0000-0000-0000000000a1', null, 'q-c', true)$$,
  'writing through the function still works'
);
select is((select count(*)::int from fedeep.bookmarks), 2, 'the function wrote only for user a');
reset role;

select is(
  (select question_id from fedeep.bookmarks where user_id = '00000000-0000-0000-0000-0000000000b1'),
  'q-b',
  'user b row is untouched'
);

select * from finish();
rollback;
