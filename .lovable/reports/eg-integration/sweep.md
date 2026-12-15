# Non-member friend data: sweep (15 Dec 2026)

No code changed and no SQL run. Row counts are Ben's to run: every statement below is read-only.
The repo shows table shapes, not rows and not the contents of JSON columns, so section C exists to catch what the repo cannot show.

"Connected member" below means: a `whs_connections` row with the same `passport_id` and `deleted_at IS NULL`. Confirm that is the definition wanted before piece two.

## Rulings recorded
1. Only connected members keep the 30-day flame and can be named in the hot-streak insight.
2. Nightly rank table: same rule, rank included; writer fixed before or with the delete.
3. Friends list: keep name, club, current handicap (overwritten each sync); stop storing a non-member's last round date, course and score. No shadow history anywhere.
4. To record, not to build: holding any non-member data needs a public page saying what clbhouz holds about non-member friends, why, and how to have it removed.

## A. Stores found in the repo

| # | Store | Kind | What it holds about a non-member | Written by | Under the rulings |
|---|---|---|---|---|---|
| 1 | `whs_friend_handicap_snapshots` | table | passport id, handicap, date (history) | trigger `log_friend_handicap_snapshot()`, body not in repo | delete non-members; guard the trigger (SQL) |
| 2 | `whs_friend_leaderboard_snapshots` | table | friend row id, handicap, rank, stale flag, 90 nightly rows | `snapshot-friend-leaderboard/index.ts:140-157` | delete non-members; writer is repo code |
| 3 | `whs_friends` | table | name, club, handicap, **gender, photo URL, privacy mode**, last round date/course/score, first/last seen | `_shared/eg-api.ts:803-829` | keep name/club/handicap; last round goes; gender/photo/privacy mode not ruled on |
| 4 | `friend_rivalry` | table | `rival_friend_row_id`, `rival_handicap`, `rival_trend_delta`, shared-round JSON | SQL `compute_friend_rivalries` (`20260530113717_…sql`) | NEW. Trend delta is derived from history. Needs a ruling |
| 5 | `whs_ai_insights` | table | `friend_narrative` free text that can name a friend, their gap and last course | `generate-handicap-insights/index.ts:391` | NEW. Text copy of friend data; `date_key` suggests more than one row per member |
| 6 | `whs_invites` | table | invitee passport id, name, club | `create-whs-invite/index.ts:120-127` | NEW. Contact record created by a member's deliberate invite |
| 7 | `whs_invite_completions` | table | invitee passport id (they have joined by then) | not in repo | member data, listed for completeness |
| 8 | `whs_friend_matches` | view | everything in #3 plus member match | view over #3 | follows #3 |
| 9 | `whs_friend_window_rankings`, `whs_friend_course_bests` | views | keyed on `friend_connection_id`, so members only | views | none expected; confirm in C |
| 10 | `friend_featured_round`, `gam_friend_handicap_leaderboard_view`, `user_friends`, `user_friend_pairs` | tables/views | keyed on `user_id` only | — | members only |

Also: `upsertFriends` never deletes. A friend removed in England Golf stays in `whs_friends` with an old `last_seen_at`. That is accumulation and contradicts "current values only".

## B. What the Friends leaderboard shows for a non-member today
- Row: rank, photo (England Golf's URL), name, club, handicap, flame, and a "STALE" pill at 60% opacity when applicable (`CircleRow.tsx:159,203-216`, `LeaderboardRow.tsx:261-279`). Last round is **not printed** on the row.
- Last round **decides the row's group**: active means a round within 90 days; no date means inactive (`buildLeaderboardCohorts.ts:28-44`, mirrored in the nightly job `:39-44`). Remove the date and every non-member becomes STALE, dimmed, and ranked below every active member whatever their handicap. Design decision needed.
- Friend sheet for a non-member prints "last seen" from the last round date (`FriendSheet.tsx:195-197`).
- Friends' rounds feed prints a card per non-member: date, course, gross (`src/lib/whs/api.ts:632-650`, `FriendRoundRow.tsx:83-99`). These cards go.
- Insights: closest rival's last course and date (`generate-handicap-insights/index.ts:621-622`), recently-active count and notable course (`:647-669`). Both lose non-members' last round.

## C. Statements for Ben (read-only)

```sql
-- C1. Every column anywhere whose name suggests a friend or passport key.
select table_schema, table_name, column_name, data_type
from information_schema.columns
where table_schema not in ('pg_catalog','information_schema')
  and (column_name ~* '(friend|passport|invitee|rival|membership_number)')
order by 1,2,3;

-- C2. Every matview, and every view/matview/function whose body mentions the friend stores.
select schemaname, matviewname from pg_matviews;
select c.relkind, n.nspname, c.relname
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where c.relkind in ('v','m') and pg_get_viewdef(c.oid) ~* 'whs_friend';
select n.nspname, p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.prosrc ~* '(whs_friends|whs_friend_handicap_snapshots|whs_friend_leaderboard_snapshots|friend_passport_id)';

-- C3. Triggers on the friend stores (finds audit/history writers).
select event_object_table, trigger_name, action_timing, event_manipulation, action_statement
from information_schema.triggers
where event_object_table in ('whs_friends','whs_friend_handicap_snapshots','whs_friend_leaderboard_snapshots','friend_rivalry','whs_invites');

-- C4. JSON/text columns that could carry friend names (caches).
select table_name, column_name, data_type from information_schema.columns
where table_schema='public' and data_type in ('jsonb','json')
  and table_name ~* '(cache|insight|whs|friend|rival|leaderboard|snapshot)';

-- C5. Row counts, total and non-member.
with m as (select distinct passport_id from whs_connections where deleted_at is null)
select 'whs_friends' t, count(*) total,
       count(*) filter (where m.passport_id is null) non_member_rows,
       count(distinct f.friend_passport_id) filter (where m.passport_id is null) non_member_people
from whs_friends f left join m on m.passport_id=f.friend_passport_id
union all
select 'whs_friend_handicap_snapshots', count(*), count(*) filter (where m.passport_id is null),
       count(distinct s.friend_passport_id) filter (where m.passport_id is null)
from whs_friend_handicap_snapshots s left join m on m.passport_id=s.friend_passport_id
union all
select 'whs_friend_leaderboard_snapshots', count(*), count(*) filter (where m.passport_id is null),
       count(distinct f.friend_passport_id) filter (where m.passport_id is null)
from whs_friend_leaderboard_snapshots s
left join whs_friends f on f.id=s.friend_row_id left join m on m.passport_id=f.friend_passport_id
union all
select 'friend_rivalry (friend-row rivals)', count(*), count(*) filter (where m.passport_id is null),
       count(distinct f.friend_passport_id) filter (where m.passport_id is null)
from friend_rivalry r join whs_friends f on f.id=r.rival_friend_row_id
left join m on m.passport_id=f.friend_passport_id
union all
select 'whs_invites', count(*), count(*) filter (where m.passport_id is null),
       count(distinct i.invitee_passport_id) filter (where m.passport_id is null)
from whs_invites i left join m on m.passport_id=i.invitee_passport_id;

-- C6. Orphans: nightly rows whose friend row no longer exists; friends not seen recently.
select count(*) from whs_friend_leaderboard_snapshots s
where not exists (select 1 from whs_friends f where f.id=s.friend_row_id);
select count(*) filter (where last_seen_at < now()-interval '30 days') not_seen_30d, count(*) total from whs_friends;

-- C7. Insight text rows.
select count(*) total, count(distinct connection_id) members,
       count(*) filter (where friend_narrative <> '') with_friend_text from whs_ai_insights;
```

In C5 a nightly row whose friend row is gone counts as non-member; C6 separates those.

## D. Order for the batch (nothing built yet)
1. Rulings on the open points (leaderboard grouping, stores 4–6, gender/photo/privacy mode, removed friends).
2. Writers first: friends sync, nightly job (repo code); history trigger, rivalry function, leaderboard function (SQL for Ben).
3. Readers: friends' rounds cards, friend sheet line, insights.
4. Fresh C5 immediately before each delete; delete; C5 again.

---

# Addendum, 15 Dec 2026 08:15: Ben's ruling supersedes "Rulings recorded" above

Non-members are shown nowhere and retained nowhere. Sections A (last column), B and D above are superseded; the store list and statements C1–C7 stand, and piece two now covers every store they find.

## Built
- One point of receipt: `egListFriends(client, token, …)` in `_shared/eg-api.ts`. The raw fetch (`fetchFriendsPageRaw`) is module-private. Entries whose passport id has no `whs_connections` row with `deleted_at IS NULL` are dropped before the function returns. Fails closed: a failed membership read throws with no payload content.
- `whs-fetch-core.ts` passes its client in and logs the error message only.
- `src/test/egFriendsDiscard.test.ts` (8): keeps members only, live-connection query, empty, fail closed with no golfer in the error, single door (endpoint named once, raw fetch not exported).
- Effect until piece two: existing non-member rows stop being refreshed and stay as they are; nothing new is written.

## Correction to the brief's wording
The friends list does not arrive with the dashboard response. clbhouz asks for it: a separate request, `POST /api/v1/mygolf/list-friends`, first 100 friends, on every sync. It is still needed to find member friends, so the request stays.

## Findings Ben asked for

### England Golf's privacy flag: stored, never read, never honoured
- Written: `eg-api.ts` `upsertFriends`, `friend_privacy_mode: f.PrivacyMode`.
- Read: by nothing. No file under `src`, `supabase/functions` or `supabase/migrations` in the repo reads `friend_privacy_mode` or `PrivacyMode`. (Functions whose bodies are not in the repo cannot be ruled out: C2 lists them.)
- Consequence: a golfer set to restricted in England Golf was still shown on leaderboards, friend sheets, rounds cards and insights, member or not. This holds for member friends after the non-member work. Statement to size it:
  `select friend_privacy_mode, count(*), count(distinct friend_passport_id) from whs_friends group by 1;`
- The values England Golf sends are not documented in the repo; the statement shows them.
- Recommendation: decide what each value must mean on clbhouz and apply it at the same point of receipt; until then the flag is a record that we knew.

### Gender: stored for every friend, read by nothing
- Written only by `upsertFriends` (`friend_gender`), for member and non-member friends alike. The member's own gender in England Golf's user details (`EgUserDetails.Gender`) is typed but never stored.
- Read: by nothing in the repo.
- Recommendation: stop storing it for everyone and drop the column (SQL for Ben). Not done in this batch.

### Photo link: England Golf's image URLs are hotlinked
- Stored as `friend_thumbnail_url`, rendered straight from England Golf's servers: `FriendSheet.tsx:189`, `LeaderboardRow.tsx:200`, `CircleRow.tsx:138`, friends' rounds cards and rivalry (`src/lib/whs/api.ts:569-640, 963, 1046, 1072`).
- For member friends the leaderboard function substitutes the clbhouz profile photo; the England Golf link remains the fallback when a member has none.
- Recommendation: members show their clbhouz photo or the app's silhouette, never England Golf's link; stop storing it.

## Still to do
1. Screens: stop showing non-members and give each friends surface an invitation-style empty state (leaderboard, circle, friends' rounds, friend sheet, compare, rivalry, welcome first look). Existing tests pin non-member rows; corrections get listed first.
2. Insights and nightly job read members only; invite flow built as gone, kept separable (`create-whs-invite`, `whs_invites`).
3. A friend who later disconnects must leave other members' lists: needs a reconcile at sync or in the disconnect path. Held until piece two has run, so it does not pre-empt the counted delete.
4. SQL for Ben: history trigger, leaderboard/rivalry/matches functions, piece two over every store, column drops.
5. Four-quarter suite run against 14,656 / 1,160 once the screens land (so far +8 tests, +1 file, related 43/43).
