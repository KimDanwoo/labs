begin;
select plan(21);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000a2', 'authenticated', 'authenticated', 'a2@example.com'),
  ('00000000-0000-0000-0000-0000000000b2', 'authenticated', 'authenticated', 'b2@example.com');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000a2", "role": "authenticated"}';

select lives_ok($$select fedeep.put_record('00000000-0000-0000-0000-0000000000a2', 0, 'q-1', true, 0, '2026-12-08', '2026-12-01T10:00:00Z', '2026-12-01')$$, 'a records a known question with activity');
select is((select count(*)::int from fedeep.study_activity), 1, 'the activity row is stored with the record');
select throws_ok($$select fedeep.put_record('00000000-0000-0000-0000-0000000000b2', 0, 'q-2', false, 0, null, now(), null)$$, 'FD001', null, 'an operation for another owner is rejected');
select throws_ok($$select fedeep.put_record('00000000-0000-0000-0000-0000000000a2', 0, 'q-2', false, 3, null, now(), null)$$, '23514', null, 'an unknown question cannot keep a recheck schedule');
select lives_ok($$select fedeep.set_bookmark('00000000-0000-0000-0000-0000000000a2', 0, 'q-1', true)$$, 'a bookmarks q-1');
select lives_ok($$select fedeep.set_bookmark('00000000-0000-0000-0000-0000000000a2', 0, 'q-1', true)$$, 'bookmarking twice is idempotent');
select lives_ok($$select fedeep.put_custom_set('00000000-0000-0000-0000-0000000000a2', 0, '11111111-1111-1111-1111-111111111111', ' 면접 ', array['q-1'])$$, 'a saves a set');
select is((select name from fedeep.custom_sets), '면접', 'the set name is trimmed');

select lives_ok($$select fedeep.import_local('00000000-0000-0000-0000-0000000000a2', '22222222-2222-2222-2222-222222222222',
  '{"records":[{"question_id":"q-1","is_known":false,"recheck_count":0,"next_check":null,"last_reviewed":"2026-11-01T00:00:00Z"},{"question_id":"q-3","is_known":false,"recheck_count":0,"next_check":null,"last_reviewed":"2026-11-01T00:00:00Z"}],
    "activity":[{"day":"2026-11-01","question_id":"q-3"}],"bookmarks":["q-3"],"sets":[{"name":"가져온 세트","question_ids":["q-3"]}]}')$$, 'a imports this browser records');
select ok((select is_known from fedeep.question_records where question_id = 'q-1'), 'an older imported record does not overwrite a newer one');
select lives_ok($$select fedeep.import_local('00000000-0000-0000-0000-0000000000a2', '22222222-2222-2222-2222-222222222222', '{"sets":[{"name":"가져온 세트","question_ids":["q-3"]}]}')$$, 'retrying the same import is accepted');
select is((select count(*)::int from fedeep.custom_sets), 2, 'retrying the same import does not duplicate sets');

select lives_ok($$select fedeep.put_record('00000000-0000-0000-0000-0000000000a2', 0, 'q-1', false, 0, null, '2026-11-15T00:00:00Z', null)$$, 'an older review from an offline device runs');
select ok((select is_known from fedeep.question_records where question_id = 'q-1'), 'an older review does not overwrite a newer one');
select lives_ok($$select fedeep.put_record('00000000-0000-0000-0000-0000000000a2', null, 'q-4', false, 0, null, '2999-01-01T00:00:00Z', null)$$, 'an operation made before the first sync is accepted');
select ok((select last_reviewed <= now() from fedeep.question_records where question_id = 'q-4'), 'a future review time is clamped to the server time');
select lives_ok($$select fedeep.import_local('00000000-0000-0000-0000-0000000000a2', '33333333-3333-3333-3333-333333333333',
  '{"records":[{"question_id":"q-5","is_known":false,"recheck_count":4,"next_check":null,"last_reviewed":"2026-11-01T00:00:00Z"}],"sets":[{"name":"가져온 세트","question_ids":["q-3"]},{"name":"","question_ids":["q-1"]}]}')$$, 'an import with invalid entries still succeeds');
select is((select is_known from fedeep.question_records where question_id = 'q-5'), null, 'the invalid record is skipped');
select is(fedeep.delete_my_data(), 1, 'a deletes their fe-deep data and gets the new generation');
select throws_ok($$select fedeep.set_bookmark('00000000-0000-0000-0000-0000000000a2', 0, 'q-9', true)$$, 'FD002', null, 'a queued operation from before the deletion is rejected');
select is((fedeep.snapshot()->>'generation')::int, 1, 'the snapshot reports the new generation');

select * from finish();
rollback;
