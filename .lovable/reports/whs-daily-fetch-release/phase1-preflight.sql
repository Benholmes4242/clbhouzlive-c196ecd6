-- WHS Phase 1 live dependency inventory.
-- READ ONLY: Ben runs this manually and returns the output. Do not apply Phase 1 before the audit.
-- No schema or data is changed by these statements.

-- 1. Physical table, grants, RLS and policies.
SELECT c.oid::regclass AS relation, c.relkind, c.relrowsecurity, c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname IN ('whs_scores', 'whs_score_holes', 'whs_friends', 'whs_handicap_snapshots', 'user_profiles')
ORDER BY c.relname;

SELECT c.oid::regclass AS relation, c.relacl AS grants
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname IN ('whs_scores', 'whs_score_holes', 'whs_friends', 'whs_handicap_snapshots')
ORDER BY c.relname;

SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('whs_scores', 'whs_score_holes', 'whs_friends', 'whs_handicap_snapshots')
ORDER BY tablename, policyname;

-- 2. Every live trigger on the score table, including definitions absent from migration history.
SELECT t.tgname, t.tgenabled, p.oid::regprocedure AS function, pg_get_triggerdef(t.oid) AS definition
FROM pg_trigger t
JOIN pg_class c ON c.oid = t.tgrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE NOT t.tgisinternal AND n.nspname = 'public' AND c.relname = 'whs_scores'
ORDER BY t.tgname;

-- 3. Live views and functions whose definitions reference scores.
-- pg_get_viewdef / pg_get_functiondef provide the exact definitions needed for a safe handover.
SELECT c.oid::regclass AS view_name, pg_get_viewdef(c.oid, true) AS definition
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind IN ('v', 'm')
  AND pg_get_viewdef(c.oid, true) ILIKE '%whs_scores%'
ORDER BY c.relname;

SELECT p.oid::regprocedure AS function_name, p.prosecdef AS security_definer, pg_get_functiondef(p.oid) AS definition
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND pg_get_functiondef(p.oid) ILIKE '%whs_scores%'
ORDER BY p.proname;

-- 4. Columns/constraints/indexes needed to preserve the physical table and plan pending values.
SELECT table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('whs_scores', 'whs_score_holes', 'whs_friends', 'whs_handicap_snapshots', 'user_profiles')
  AND (table_name IN ('whs_scores', 'whs_score_holes')
       OR column_name IN ('eg_handicap_index', 'manual_handicap_index', 'friend_handicap_index', 'last_round_played_at', 'last_round_course_name', 'last_round_adjusted_gross'))
ORDER BY table_name, ordinal_position;

SELECT tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public' AND tablename IN ('whs_scores', 'whs_score_holes')
ORDER BY tablename, indexname;
