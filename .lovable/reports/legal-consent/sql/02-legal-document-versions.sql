-- 02-legal-document-versions.sql  CHANGES THE DATABASE. Ben runs this by hand.
--
-- What it does
--   1. Creates legal_document_versions: one row per published wording of a
--      legal document, with its body, effective date, when it went live and
--      when it was superseded.
--   2. Adds a trigger on legal_documents so every save, publish, unpublish and
--      delete from now on writes history, whichever screen or tool made it.
--      If history cannot be written the save itself fails; wording never
--      changes without a record.
--   3. Records the wording that is live right now as the first version.
--   4. Records, per document, that nothing before this moment was kept.
--
-- Scope: EVERY row in legal_documents, not only the three the connect screen
-- links. Nothing below filters by slug. On 16 Dec 2026 the public read showed
-- ten published rows: terms, privacy, community-guidelines, acceptable-use,
-- cookies, copyright, handicap-data, child-safety, contact,
-- business-verification. Each published row gets a first recorded version and
-- every row, published or not, gets a dated gap record. The counts are taken
-- when this runs, not written here.
--
-- legal_documents itself has no created_at column and no version column
-- (columns: id, slug, title, body, effective_date, is_published, sort_order,
-- updated_at). When a document was first written, and how many times it has
-- been replaced, is recorded nowhere.
--
-- What it does not do: it does not reconstruct earlier wording. That is gone.
--
-- One transaction. Any failed check rolls the whole thing back.

begin;

create table public.legal_document_versions (
  id                  uuid primary key default gen_random_uuid(),
  -- legal_documents.id. Deliberately not a foreign key: history must outlive a deleted document.
  document_id         uuid not null,
  slug                text not null,
  title               text not null,
  body                text not null,
  -- Kept as text, exactly as the document row holds it, so a save can never fail on a date format.
  effective_date      text,
  -- When this wording became the published wording, as far as the record knows.
  -- For a first recorded version this is when recording began, not when the wording was first published.
  published_from      timestamptz not null default now(),
  superseded_at       timestamptz,
  superseded_reason   text check (superseded_reason in ('edited', 'unpublished', 'deleted')),
  -- legal_documents.updated_at at the moment this version was recorded.
  row_last_saved_at   timestamptz,
  -- The signed-in person who made the save; empty when the change came from the SQL editor.
  recorded_by         uuid,
  -- True only for the wording that was already live when recording began.
  is_first_recorded   boolean not null default false,
  note                text,
  constraint legal_document_versions_superseded_pair
    check ((superseded_at is null) = (superseded_reason is null))
);

-- At most one live version per document.
create unique index legal_document_versions_one_live
  on public.legal_document_versions (document_id) where superseded_at is null;
create index legal_document_versions_slug_time
  on public.legal_document_versions (slug, published_from);

create table public.legal_document_history_gaps (
  id            uuid primary key default gen_random_uuid(),
  document_id   uuid not null,
  slug          text not null,
  -- Nothing published before this moment was kept.
  gap_ends_at   timestamptz not null,
  note          text not null,
  recorded_at   timestamptz not null default now()
);

grant all on public.legal_document_versions     to service_role;
grant all on public.legal_document_history_gaps to service_role;

-- No policies: nobody reads or writes these through the app. Only the server role and the SQL editor.
alter table public.legal_document_versions     enable row level security;
alter table public.legal_document_history_gaps enable row level security;

-- History rows are permanent. The only change ever allowed is closing a live version, once.
create function public.legal_document_versions_guard()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'legal_document_versions rows are permanent and cannot be deleted';
  end if;
  if old.superseded_at is not null then
    raise exception 'legal_document_versions: version % is already closed and cannot be changed', old.id;
  end if;
  if new.id is distinct from old.id
     or new.document_id is distinct from old.document_id
     or new.slug is distinct from old.slug
     or new.title is distinct from old.title
     or new.body is distinct from old.body
     or new.effective_date is distinct from old.effective_date
     or new.published_from is distinct from old.published_from
     or new.row_last_saved_at is distinct from old.row_last_saved_at
     or new.recorded_by is distinct from old.recorded_by
     or new.is_first_recorded is distinct from old.is_first_recorded
     or new.note is distinct from old.note then
    raise exception 'legal_document_versions: only superseded_at and superseded_reason may be set';
  end if;
  return new;
end;
$$;

create trigger legal_document_versions_guard
  before update or delete on public.legal_document_versions
  for each row execute function public.legal_document_versions_guard();

-- Writes history on every change to legal_documents.
create function public.legal_documents_record_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  was_live boolean := false;
  is_live  boolean := false;
  changed  boolean := false;
  at_time  timestamptz := clock_timestamp();
begin
  if tg_op in ('UPDATE', 'DELETE') then
    was_live := coalesce(old.is_published, false);
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    is_live := coalesce(new.is_published, false);
  end if;
  if tg_op = 'UPDATE' then
    changed := new.slug is distinct from old.slug
            or new.title is distinct from old.title
            or new.body is distinct from old.body
            or new.effective_date::text is distinct from old.effective_date::text;
  end if;

  -- Close the live version when it stops being what the public sees.
  if was_live and (tg_op = 'DELETE' or not is_live or changed) then
    update public.legal_document_versions
       set superseded_at = at_time,
           superseded_reason = case
             when tg_op = 'DELETE' then 'deleted'
             when not is_live then 'unpublished'
             else 'edited' end
     where document_id = old.id and superseded_at is null;
  end if;

  -- Open a new version when published wording appears or changes.
  if is_live and (tg_op = 'INSERT' or not was_live or changed) then
    insert into public.legal_document_versions
      (document_id, slug, title, body, effective_date, published_from, row_last_saved_at, recorded_by)
    values
      (new.id, new.slug, new.title, new.body, new.effective_date::text, at_time, new.updated_at, auth.uid());
  end if;

  return null;
end;
$$;

revoke all on function public.legal_documents_record_version() from public, anon, authenticated;
revoke all on function public.legal_document_versions_guard()  from public, anon, authenticated;

create trigger legal_documents_record_version
  after insert or update or delete on public.legal_documents
  for each row execute function public.legal_documents_record_version();

-- The wording live right now becomes the first recorded version of each document.
insert into public.legal_document_versions
  (document_id, slug, title, body, effective_date, published_from, row_last_saved_at, is_first_recorded, note)
select d.id, d.slug, d.title, d.body, d.effective_date::text, now(), d.updated_at, true,
       'First recorded version. This wording was already published when recording began. '
       || 'The document row was last saved at ' || coalesce(d.updated_at::text, 'an unrecorded time')
       || '; when this wording was first published is not recorded.'
from public.legal_documents d
where coalesce(d.is_published, false);

-- The gap, dated. One row per document that exists today, published or not.
insert into public.legal_document_history_gaps (document_id, slug, gap_ends_at, note)
select d.id, d.slug, now(),
       'No wording of this document published before this moment was kept. Each save replaced the previous text. '
       || 'Earlier versions cannot be reconstructed from the app and have not been. '
       || 'What a member was shown before this moment cannot be established from this table.'
from public.legal_documents d;

-- Checks. Counted here, not written in advance.
do $$
declare
  n_published int;
  n_first     int;
  n_docs      int;
  n_gaps      int;
  n_mismatch  int;
begin
  select count(*) into n_published from public.legal_documents where coalesce(is_published, false);
  select count(*) into n_first     from public.legal_document_versions where is_first_recorded and superseded_at is null;
  select count(*) into n_docs      from public.legal_documents;
  select count(*) into n_gaps      from public.legal_document_history_gaps;
  select count(*) into n_mismatch
    from public.legal_documents d
    join public.legal_document_versions v on v.document_id = d.id and v.superseded_at is null
   where v.body is distinct from d.body or v.title is distinct from d.title;

  raise notice 'published documents: %, first recorded versions: %, documents: %, gap records: %',
    n_published, n_first, n_docs, n_gaps;

  if n_first <> n_published then
    raise exception 'expected one first version per published document (% published, % recorded)', n_published, n_first;
  end if;
  if n_gaps <> n_docs then
    raise exception 'expected one gap record per document (% documents, % gap records)', n_docs, n_gaps;
  end if;
  if n_mismatch <> 0 then
    raise exception '% recorded version(s) do not match the live wording', n_mismatch;
  end if;
end;
$$;

commit;
