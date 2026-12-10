-- Read-only inspection: no application rows, passwords, API keys or tokens.
-- Run in the Supabase SQL Editor, then review the result before public release.
-- Function definitions and policies may reveal internal authorization logic;
-- share only in a trusted review channel.

select jsonb_build_object(
    'tables', (
        select coalesce(jsonb_agg(jsonb_build_object(
            'schema', n.nspname, 'table', c.relname,
            'rls_enabled', c.relrowsecurity, 'rls_forced', c.relforcerowsecurity
        ) order by n.nspname, c.relname), '[]'::jsonb)
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where (n.nspname = 'public' and c.relkind in ('r','p'))
           or (n.nspname = 'storage' and c.relname = 'objects')
    ),
    'policies', (
        select coalesce(jsonb_agg(to_jsonb(p) order by p.schemaname, p.tablename, p.policyname), '[]'::jsonb)
        from pg_policies p
        where p.schemaname = 'public'
           or (p.schemaname = 'storage' and p.tablename = 'objects')
    ),
    'table_grants', (
        select coalesce(jsonb_agg(to_jsonb(g) order by g.table_schema, g.table_name, g.grantee, g.privilege_type), '[]'::jsonb)
        from information_schema.role_table_grants g
        where g.table_schema in ('public','storage')
          and g.grantee in ('anon','authenticated','PUBLIC')
    ),
    'functions', (
        select coalesce(jsonb_agg(jsonb_build_object(
            'name', p.proname,
            'arguments', pg_get_function_identity_arguments(p.oid),
            'security_definer', p.prosecdef,
            'settings', p.proconfig,
            'anon_execute', has_function_privilege('anon', p.oid, 'EXECUTE'),
            'authenticated_execute', has_function_privilege('authenticated', p.oid, 'EXECUTE'),
            'definition', pg_get_functiondef(p.oid)
        ) order by p.proname, p.oid), '[]'::jsonb)
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prokind = 'f'
          and not exists (
              select 1 from pg_depend d
              where d.classid = 'pg_proc'::regclass and d.objid = p.oid
                and d.refclassid = 'pg_extension'::regclass and d.deptype = 'e'
          )
    ),
    'buckets', (
        select coalesce(jsonb_agg(jsonb_build_object(
            'id', id, 'public', public, 'file_size_limit', file_size_limit,
            'allowed_mime_types', allowed_mime_types
        ) order by id), '[]'::jsonb)
        from storage.buckets
        where id in ('presentations','session-slides')
    )
) as security_audit;
