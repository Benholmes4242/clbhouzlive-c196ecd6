-- Archived season podium: a departing member's placing loses its name.
-- Run while the table is empty. Self-checking; undo at the foot.
BEGIN;
ALTER TABLE public.season_podium_archive ALTER COLUMN first_place_user_id DROP NOT NULL;
DO $$
DECLARE c record; n int := 0;
BEGIN
  FOR c IN
    SELECT con.conname, a.attname AS col, con.confrelid::regclass AS target, fa.attname AS target_col
    FROM pg_constraint con
    JOIN pg_attribute a  ON a.attrelid  = con.conrelid  AND a.attnum  = con.conkey[1]
    JOIN pg_attribute fa ON fa.attrelid = con.confrelid AND fa.attnum = con.confkey[1]
    WHERE con.conrelid = 'public.season_podium_archive'::regclass AND con.contype = 'f'
      AND a.attname IN ('first_place_user_id','second_place_user_id','third_place_user_id')
  LOOP
    EXECUTE format('ALTER TABLE public.season_podium_archive DROP CONSTRAINT %I', c.conname);
    EXECUTE format('ALTER TABLE public.season_podium_archive ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %s (%I) ON DELETE SET NULL',
                   c.conname, c.col, c.target, c.target_col);
    n := n + 1;
  END LOOP;
  IF n <> 3 THEN RAISE EXCEPTION 'expected 3 placing links, found %', n; END IF;
  IF (SELECT count(*) FROM pg_constraint con
      JOIN pg_attribute a ON a.attrelid = con.conrelid AND a.attnum = con.conkey[1]
      WHERE con.conrelid = 'public.season_podium_archive'::regclass AND con.contype = 'f'
        AND a.attname IN ('first_place_user_id','second_place_user_id','third_place_user_id')
        AND con.confdeltype = 'n') <> 3 THEN
    RAISE EXCEPTION 'not all three placing links are SET NULL';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='season_podium_archive'
             AND column_name IN ('first_place_user_id','second_place_user_id','third_place_user_id') AND is_nullable='NO') THEN
    RAISE EXCEPTION 'a placing column is still required';
  END IF;
END $$;
COMMIT;

-- UNDO (only while no placing is empty): run the same block with
-- "ON DELETE NO ACTION" in place of "ON DELETE SET NULL" and the SET NULL
-- check removed, then:
-- ALTER TABLE public.season_podium_archive ALTER COLUMN first_place_user_id SET NOT NULL;
