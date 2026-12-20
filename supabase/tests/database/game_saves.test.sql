begin;
select plan(22);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a3', 'authenticated', 'authenticated', 'a3@example.com'),
  ('00000000-0000-0000-0000-0000000000b3', 'authenticated', 'authenticated', 'b3@example.com');

set local role anon;
select throws_ok($$select game.list_saves('00000000-0000-0000-0000-0000000000a3')$$, '42501', null, 'anon cannot list saves');
select throws_ok($$select * from game.saves$$, '42501', null, 'anon cannot read the saves table');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a3", "role": "authenticated"}';

select throws_ok($$select * from game.saves$$, '42501', null, 'a signed-in user cannot read the table directly');
select throws_ok($$insert into game.saves (user_id, slot, data, version, saved_at) values ('00000000-0000-0000-0000-0000000000a3', 'gostop', '{"schema":1,"keys":{}}', 1, now())$$, '42501', null, 'a signed-in user cannot write the table directly');
select throws_ok($$select game.lock_account('00000000-0000-0000-0000-0000000000a3')$$, '42501', null, 'the internal lock is not callable');
select is((game.list_saves('00000000-0000-0000-0000-0000000000a3')->>'generation')::int, 0, 'a new account starts at generation 0');

select is((game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'gostop', 0, '{"schema":1,"keys":{"gostop:record":{"played":1}}}', '2026-12-01T10:00:00Z')->>'version')::int, 1, 'the first save gets version 1');
select is((game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'gostop', 0, '{"schema":1,"keys":{"gostop:record":{"played":9}}}', now())->>'ok')::boolean, false, 'a save based on an old version is reported as a conflict');
select is((game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'gostop', 0, '{"schema":1,"keys":{}}', now())->'data'->'keys'->'gostop:record'->>'played')::int, 1, 'the conflict returns the current server document');
select is((game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'gostop', 1, '{"schema":1,"keys":{"gostop:record":{"played":2}}}', now())->>'version')::int, 2, 'a save based on the current version wins');
select is((game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'sudoku', 3, '{"schema":1,"keys":{}}', now())->>'version')::int, 0, 'a missing slot reports version 0 on conflict');
select ok((game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'guess-word', 0, '{"schema":1,"keys":{}}', '2999-01-01T00:00:00Z')->>'saved_at')::timestamptz <= now(), 'a future save time is clamped to the server time');

select throws_ok($$select game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'chess', 0, '{"schema":1,"keys":{}}', now())$$, '23514', null, 'an unknown slot is rejected');
select throws_ok($$select game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'sudoku', 0, '{"keys":{}}', now())$$, '23514', null, 'a document without the schema version is rejected');
select throws_ok($$select game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'sudoku', 0, jsonb_build_object('schema', 1, 'keys', jsonb_build_object('big', (select string_agg(md5(i::text), '') from generate_series(1, 3000) as i))), now())$$, '23514', null, 'a document over 64KB is rejected');
select throws_ok($$select game.put_save('00000000-0000-0000-0000-0000000000b3', 0, 'gostop', 0, '{"schema":1,"keys":{}}', now())$$, 'FD001', null, 'a save for another account is rejected');
select throws_ok($$select game.put_save('00000000-0000-0000-0000-0000000000a3', null, 'gostop', 2, '{"schema":1,"keys":{}}', now())$$, 'FD002', null, 'a save without a known generation is rejected');

select is(game.delete_my_data('00000000-0000-0000-0000-0000000000a3'), 1, 'deleting game data raises the generation');
select is(jsonb_array_length(game.list_saves('00000000-0000-0000-0000-0000000000a3')->'saves'), 0, 'deleting game data removes every save');
select throws_ok($$select game.put_save('00000000-0000-0000-0000-0000000000a3', 0, 'gostop', 2, '{"schema":1,"keys":{}}', now())$$, 'FD002', null, 'a save from before the deletion is rejected');

set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b3", "role": "authenticated"}';
select is(jsonb_array_length(game.list_saves('00000000-0000-0000-0000-0000000000b3')->'saves'), 0, 'b does not see a saves');
select throws_ok($$select game.list_saves('00000000-0000-0000-0000-0000000000a3')$$, 'FD001', null, 'b cannot list a saves');

select * from finish();
rollback;
