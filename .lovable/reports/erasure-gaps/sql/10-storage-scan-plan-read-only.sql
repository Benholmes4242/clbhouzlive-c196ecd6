-- 10. READ ONLY. What the storage scan (statement 11) will read: catalogue only, no row of any table is read.
-- One line per table: how many columns it will look at in its single pass, and the planner's row estimate.
-- Use it to spot a very large table before running 11 (11 has a skip list for exactly that).
SELECT c.table_schema, c.table_name,
       count(*) AS columns_scanned,
       max(pc.reltuples)::bigint AS estimated_rows,
       pg_size_pretty(pg_total_relation_size(max(pc.oid))) AS size
FROM information_schema.columns c
JOIN information_schema.tables tb USING (table_schema, table_name)
JOIN pg_class pc ON pc.relname = c.table_name
 AND pc.relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = c.table_schema)
WHERE tb.table_type = 'BASE TABLE'
  AND (c.table_schema = 'public' OR (c.table_schema, c.table_name) = ('auth', 'users'))
  AND (c.data_type IN ('text', 'character varying', 'jsonb', 'json') OR c.udt_name IN ('_text', '_varchar'))
GROUP BY c.table_schema, c.table_name
ORDER BY pg_total_relation_size(max(pc.oid)) DESC;
