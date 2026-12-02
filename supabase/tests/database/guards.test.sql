begin;
select plan(2);

select is(
  (
    select coalesce(array_agg(format('%I.%I', n.nspname, c.relname) order by n.nspname, c.relname), '{}')
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r', 'p')
      and not c.relrowsecurity
      and n.nspname not in ('auth', 'storage', 'realtime', 'supabase_functions', 'supabase_migrations', 'extensions', 'graphql', 'graphql_public', 'pgbouncer', 'vault', 'net', 'cron', 'pgsodium', 'pgsodium_masks', 'information_schema', 'pg_catalog', 'pg_toast', '_realtime', '_analytics')
      and n.nspname not like 'pg_temp%'
  ),
  '{}'::text[],
  'every app table has row level security'
);

select is(
  (
    select coalesce(array_agg(p.oid::regprocedure::text order by p.proname), '{}')
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'fedeep', 'game')
      and has_function_privilege('anon', p.oid, 'execute')
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  ),
  '{}'::text[],
  'anon cannot execute app functions'
);

select * from finish();
rollback;
