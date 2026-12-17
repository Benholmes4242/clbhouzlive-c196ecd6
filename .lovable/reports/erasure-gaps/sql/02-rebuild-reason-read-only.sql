-- READ ONLY. Run first and send me the output: every trigger on the record
-- boards, as the database holds it today.
SELECT t.tgname, pg_get_triggerdef(t.oid) AS definition
FROM pg_trigger t
WHERE t.tgrelid = 'public.gam_course_legends'::regclass AND NOT t.tgisinternal
ORDER BY t.tgname;
