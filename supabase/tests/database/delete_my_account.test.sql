begin;
select plan(7);

select has_function('public', 'delete_my_account', array[]::text[]);
select ok(not has_function_privilege('anon', 'public.delete_my_account()', 'execute'), 'anon cannot delete accounts');
select ok(has_function_privilege('authenticated', 'public.delete_my_account()', 'execute'), 'a signed-in user can delete their account');

insert into auth.users (id, aud, role, email)
values
  ('00000000-0000-0000-0000-00000000000a', 'authenticated', 'authenticated', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'authenticated', 'authenticated', 'b@example.com');

set local role anon;
select throws_ok('select public.delete_my_account()', '42501', null, 'anon is refused');
reset role;

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select lives_ok('select public.delete_my_account()', 'user a deletes their own account');
reset role;

select is((select count(*)::int from auth.users where id = '00000000-0000-0000-0000-00000000000a'), 0, 'user a is gone');
select is((select count(*)::int from auth.users where id = '00000000-0000-0000-0000-00000000000b'), 1, 'user b is untouched');

select * from finish();
rollback;
