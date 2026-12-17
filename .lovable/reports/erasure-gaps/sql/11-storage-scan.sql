-- 11. The storage scan. Changes nothing that lasts: it fills a TEMPORARY table that exists only for this run.
-- Paste and run the whole of it as ONE run (the temporary table does not survive into a second run).
-- Each table is read ONCE: all its text, varchar, json/jsonb and text-array columns in a single pass.
-- Every file address found is kept in one of three forms:
--   sb   : a database-storage address        -> bucket/path
--   r2   : a media.clbhouz.co.uk address     -> path
--   bare : a path with no host               -> path as written
-- Each stored object is then classed:
--   direct : a row holds its storage address, or its bare path (with or without the bucket in front)
--   moved  : no row holds that, but a row holds the SAME path at media.clbhouz.co.uk
--   none   : no row holds it in any form
-- share-cards is the one bucket not referenced by path: round/<post id>.png is matched to posts.id.
-- Limits: a path stored with %-escapes that differ from the object name reads as "none".
-- If the run times out, put the largest tables from statement 10 in "skip" below and say which you skipped.
SET statement_timeout = '30min';
DROP TABLE IF EXISTS pg_temp.file_refs;
CREATE TEMP TABLE file_refs (kind text, k text);
DO $scan$
DECLARE
  t record;
  skip text[] := ARRAY[]::text[];   -- e.g. ARRAY['analytics_events']
BEGIN
  FOR t IN
    SELECT c.table_schema AS s, c.table_name AS n,
           string_agg(format('(t.%I::text)', c.column_name), ', ' ORDER BY c.ordinal_position) AS v
    FROM information_schema.columns c
    JOIN information_schema.tables tb USING (table_schema, table_name)
    WHERE tb.table_type = 'BASE TABLE'
      AND (c.table_schema = 'public' OR (c.table_schema, c.table_name) = ('auth', 'users'))
      AND (c.data_type IN ('text', 'character varying', 'jsonb', 'json') OR c.udt_name IN ('_text', '_varchar'))
      AND c.table_name <> ALL (skip)
    GROUP BY c.table_schema, c.table_name
  LOOP
    BEGIN
      EXECUTE format($q$
        INSERT INTO file_refs
        SELECT DISTINCT r.kind, r.k
        FROM %I.%I t
        CROSS JOIN LATERAL (VALUES %s) v(val)
        CROSS JOIN LATERAL (
          SELECT 'sb', m[1] FROM regexp_matches(v.val,
            '/storage/v1/(?:object|render/image)/(?:public|sign|authenticated)/([^?"\s\\,}]+)', 'g') m
          UNION ALL
          SELECT 'r2', m[1] FROM regexp_matches(v.val,
            'media\.clbhouz\.co\.uk/(?:cdn-cgi/image/[^/]+/)?([^?"\s\\,}]+)', 'g') m
          UNION ALL
          SELECT 'bare', m[1] FROM regexp_matches(v.val,
            '(?:^|["{,])/?([^"\s:?,{}]+/[^"\s:?,{}]+\.[A-Za-z0-9]{2,5})(?=$|["},])', 'g') m
        ) r(kind, k)
        WHERE v.val LIKE '%%/%%'
      $q$, t.s, t.n, t.v);
    EXCEPTION WHEN OTHERS THEN
      INSERT INTO file_refs VALUES ('error', t.s || '.' || t.n || ': ' || SQLERRM);
    END;
  END LOOP;
END
$scan$;
CREATE INDEX ON file_refs (kind, k);
ANALYZE file_refs;
RESET statement_timeout;
WITH obj AS (
  SELECT o.bucket_id, coalesce((o.metadata->>'size')::bigint, 0) AS bytes,
    CASE
      WHEN o.bucket_id = 'share-cards' AND o.name ~ '^round/.{36}\.png$' THEN
        CASE WHEN p.pid IS NOT NULL THEN 'direct' ELSE 'none' END
      WHEN EXISTS (SELECT 1 FROM file_refs r WHERE (r.kind, r.k) IN (
             ('sb', o.bucket_id || '/' || o.name), ('bare', o.name), ('bare', o.bucket_id || '/' || o.name)))
        THEN 'direct'
      WHEN EXISTS (SELECT 1 FROM file_refs r WHERE r.kind = 'r2' AND r.k = o.name) THEN 'moved'
      ELSE 'none'
    END AS state
  FROM storage.objects o
  LEFT JOIN (SELECT id::text AS pid FROM public.posts) p
    ON o.bucket_id = 'share-cards' AND p.pid = substring(o.name from '^round/(.{36})\.png$')
)
SELECT b.id AS bucket, b.public,
  count(obj.bucket_id) AS objects, coalesce(sum(obj.bytes), 0) AS bytes,
  count(*) FILTER (WHERE obj.state = 'direct') AS direct_objects,
  coalesce(sum(obj.bytes) FILTER (WHERE obj.state = 'direct'), 0) AS direct_bytes,
  count(*) FILTER (WHERE obj.state = 'moved') AS moved_objects,
  coalesce(sum(obj.bytes) FILTER (WHERE obj.state = 'moved'), 0) AS moved_bytes,
  count(*) FILTER (WHERE obj.state = 'none') AS none_objects,
  coalesce(sum(obj.bytes) FILTER (WHERE obj.state = 'none'), 0) AS none_bytes,
  (SELECT count(*) FROM file_refs WHERE kind <> 'error') AS addresses_found,
  (SELECT string_agg(k, ' | ') FROM file_refs WHERE kind = 'error') AS tables_that_failed
FROM storage.buckets b
LEFT JOIN obj ON obj.bucket_id = b.id
GROUP BY b.id, b.public
ORDER BY bytes DESC, b.id;
