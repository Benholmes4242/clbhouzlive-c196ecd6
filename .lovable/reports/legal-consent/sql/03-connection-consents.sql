-- 03-connection-consents.sql  CHANGES THE DATABASE. Ben runs this by hand, after 02.
--
-- Creates whs_connection_consents: one row each time a member consents to a
-- handicap connection. Two kinds of row, told apart by `basis` and enforced by
-- a rule on the table so one can never be dressed up as the other:
--
--   'in-app tick box'                    ticked_at, documents_shown and statement_shown all filled.
--   'verbal, obtained before connection' ticked_at, documents_shown and statement_shown all empty.
--
-- Nothing writes to it yet. The connect screen will, once its placement is agreed.

begin;

create table public.whs_connection_consents (
  id               uuid primary key default gen_random_uuid(),
  -- Plain ids, deliberately not foreign keys: a consent record must not vanish
  -- because a connection row or an account row was later removed. Whether these
  -- rows should be removed on account deletion is a decision for Ben; nothing removes them today.
  user_id          uuid not null,
  connection_id    uuid not null,
  provider         text not null default 'england_golf',
  basis            text not null
                   check (basis in ('in-app tick box', 'verbal, obtained before connection')),
  -- When consent was given. For the in-app kind this equals ticked_at.
  -- For the verbal kind it is the connection's created_at.
  consented_at     timestamptz not null,
  -- When the member ticked the box in the app. Empty for the verbal kind.
  ticked_at        timestamptz,
  -- The documents linked beside the box and the version of each that was live:
  -- [{"slug": "...", "version_id": "<legal_document_versions.id>"}]. Empty for the verbal kind.
  documents_shown  jsonb,
  -- The exact sentence beside the tick box. Empty for the verbal kind.
  statement_shown  text,
  recorded_at      timestamptz not null default now(),
  constraint whs_connection_consents_shape check (
    (basis = 'in-app tick box'
       and ticked_at is not null
       and statement_shown is not null
       and documents_shown is not null
       and jsonb_typeof(documents_shown) = 'array'
       and jsonb_array_length(documents_shown) > 0)
    or
    (basis = 'verbal, obtained before connection'
       and ticked_at is null
       and statement_shown is null
       and documents_shown is null)
  )
);

create index whs_connection_consents_user       on public.whs_connection_consents (user_id);
create index whs_connection_consents_connection on public.whs_connection_consents (connection_id);
-- A connection has at most one verbal record. In-app records can repeat (disconnect, then connect again).
create unique index whs_connection_consents_one_verbal
  on public.whs_connection_consents (connection_id)
  where basis = 'verbal, obtained before connection';

grant all on public.whs_connection_consents to service_role;

-- No policies: written and read by the server only.
alter table public.whs_connection_consents enable row level security;

commit;

-- UNDO (loses every consent record; copy the table out first):
--   drop table public.whs_connection_consents;
