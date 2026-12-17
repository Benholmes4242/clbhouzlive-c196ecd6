-- READ ONLY. Files held in the database-side storage, per bucket.
SELECT bucket_id, count(*) AS objects, coalesce(sum((metadata->>'size')::bigint), 0) AS bytes
FROM storage.objects
GROUP BY bucket_id
ORDER BY bucket_id;
