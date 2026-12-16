-- 01-consent-expires-at.sql  CHANGES THE DATABASE. Ben runs this by hand.
-- Needs whs_connection_consents to exist (legal-consent/sql/03).
--
-- Adds expires_at to whs_connection_consents: two years after consented_at,
-- for every record of either kind. The database works the value out itself
-- from consented_at, so it is filled for every existing row the moment this
-- runs, for every row written afterwards, and can never be set to anything
-- else or drift from consented_at. Nothing in the app writes it, so the app
-- behaves the same before and after this statement.
--
-- The arithmetic is done in UTC: same calendar date and time two years on;
-- a 29 February lands on 28 February. The app's rule
-- (consentExpiresAt in supabase/functions/_shared/whsConsentRules.ts) does the same.
--
-- If any step fails, nothing is changed.

begin;

alter table public.whs_connection_consents
  add column expires_at timestamptz
  generated always as (
    ((consented_at at time zone 'UTC') + interval '2 years') at time zone 'UTC'
  ) stored;

comment on column public.whs_connection_consents.expires_at is
  'When this consent stops being valid: two years after consented_at (ICO guidance on refreshing consent; Ben''s ruling, 16 Dec 2026). Worked out by the database; never written by hand.';

-- For "which records have run out" and "which run out soon".
create index whs_connection_consents_expires on public.whs_connection_consents (expires_at);

-- Self-check: every row has a value, and it is exactly two years on.
do $$
declare bad bigint;
begin
  select count(*) into bad
    from public.whs_connection_consents
   where expires_at is null
      or expires_at <> ((consented_at at time zone 'UTC') + interval '2 years') at time zone 'UTC';
  if bad > 0 then
    raise exception 'consent expiry self-check failed for % row(s); nothing changed', bad;
  end if;
end $$;

commit;

-- LOOK AFTERWARDS (read-only): the earliest and latest expiry, by kind of record.
--   select basis, count(*), min(expires_at), max(expires_at)
--     from public.whs_connection_consents group by basis;
--
-- USEFUL LATER (read-only): each connection's current consent and whether it has run out.
--   select distinct on (connection_id) connection_id, user_id, basis, consented_at, expires_at,
--          expires_at <= now() as expired
--     from public.whs_connection_consents
--    order by connection_id, consented_at desc;
--
-- UNDO (removes only the column and its index; no consent record is lost):
--   begin;
--   drop index public.whs_connection_consents_expires;
--   alter table public.whs_connection_consents drop column expires_at;
--   commit;
