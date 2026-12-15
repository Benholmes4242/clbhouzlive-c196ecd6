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


---

# Addendum two, 15 Dec 2026 08:40: three decisions and one correction

## Correction (now in findings.md in full)
clbhouz requests each member's friends list on every sync, to identify which of their friends are also clbhouz members, and discards every non-member before anything is stored, logged or shown. We are asking, not passively receiving. The request stays because there is no way to ask England Golf for member friends only.

## Built in this batch (commit f01e64f707)
- **Screens hide non-members now**, without waiting for the deletes. One test, `isMemberFriend` (`src/lib/whs/memberFriend.ts`), is applied in every friend reader in `src/lib/whs/api.ts`: the leaderboard and circle (`fetchFriendLeaderboard`), friends' rounds (`fetchFriendsActivity`, the non-member card branch is removed), rivalries (`fetchFriendRivalries`). The featured round already required a connection. This ends the "still displayed, now also stale" state on the app side.
- **Nightly job members-only** (`snapshot-friend-leaderboard`): a friend with no clbhouz connection is skipped before ranking, so neither handicap nor rank is written for them. This is the writer fix that must precede the delete.
- **Insight writer members-only** (`generate-handicap-insights`, `computeFriendSignals`): non-members are dropped before a rival, a hot streak or a "recently active" friend is chosen. With no member friend the function returns nothing and no friend sentence is written.
- **Gender**: no longer written. The column is not named by the sync, so dropping it cannot break a sync.
- **England Golf's photo link**: no longer written, and no longer read. `pickAvatarSrc` ignores it; leaderboard, circle, friends' rounds, rivalry, featured round and the friend sheet show the clbhouz photo or the app's own fallback.
- Checks: `src/test/egMemberFriendsOnly.test.ts` (11).

## Hotlinking: the second cost
Rendering England Golf's image link did two things. It used their bandwidth. And every time a clbhouz member opened a leaderboard, friend sheet or rounds card, that member's device sent a request to England Golf's servers for each friend's picture. England Golf could therefore see, in their own access logs, when and how often clbhouz members open those screens, and from which addresses. That is something a partner notices on their side rather than hearing from us, so it is stated here. It stopped with this batch for every build that includes commit f01e64f707; stored links remain in the database until `sql/04-gender-and-photo-link.sql` is run.

## Test corrections
None are needed for what is built so far. No existing check pinned a non-member row, the England Golf photo or the stored gender: the 111 related files passed 2,247 of 2,247 with no existing test edited. If the empty-state work or the server functions break an existing check, it will be listed with the exact proposed change before anything is edited.

## Statements for Ben (`sql/`, in this order)
1. `01-read-only.sql`: C1–C7 as before, plus C8 (privacy flag values, split member / non-member), C9 (the view and three function bodies the repo does not hold) and C10 (how much gender and photo-link data is held). Read-only.
2. `02-delete-non-members.sql`: one transaction over six stores (rivalries, nightly rows, handicap history, unredeemed invitations, the insight friend sentence, the friends list). No figure is written in it. Each step counts immediately before it acts, copies exactly those rows to an undo schema, acts, then compares; any mismatch rolls the whole thing back. `02-undo.sql` goes alongside.
3. `03-guards.sql`: two database triggers so a non-member friend row or history row cannot be written by any path.
4. `04-gender-and-photo-link.sql`: clears both for every friend. The column drops wait for C9.
5. `05-finish.sql`: drops the undo copies. Until it runs, clbhouz still holds non-member data.

Not verified: none of these files has been run anywhere. They were parsed for syntax only. C2, C3 and C9 can still show a store, a delete trigger or a view these files do not cover; read them before running 02.

Two things the delete does that go beyond a literal reading and that Ben may overrule:
- Step 5 blanks the friend sentence on **every** stored insight, member-only ones included, because free text cannot be told apart row by row. It is rewritten from members only at the next insight.
- Step 4 deletes only invitations never taken up. A redeemed invitation belongs to someone who joined.

## Privacy flag: its own batch, straight after the deletes
1. Ben runs C8. It shows which values England Golf sends and how many golfers carry each, split by member and non-member.
2. Nothing is mapped until the values are seen. The repo does not document them and the type is a bare string. If any value's meaning is not self-evident, the question goes to England Golf rather than being guessed.
3. Then the flag is honoured at the single read test (`isMemberFriend`'s module) and in the three server writers, so every surface that renders a friend follows it at once: leaderboard, circle, friend sheet, friends' rounds, rivalry, featured round, compare, insights, nightly job.
The flag is still being stored for member friends, deliberately: it is what the next batch reads.

## Still open
- Empty states that read as an invitation on each friends surface. Today a member whose friends are all non-members sees the existing empty wording, which was written for "no friends yet".
- `whs_friend_matches`' definition is not in the repo. The app treats a row with a `friend_connection_id` as a member; whether the view excludes a disconnected member (`deleted_at`) is shown by C9.
- A member who later disconnects must leave other members' lists. Next in line after the deletes.
- Server functions (leaderboard, rivalry, matches view) made members-only in SQL, and the two column drops, once C9 is back.
- Invite flow: built as gone on the server side is not done; the app's invite buttons can no longer be reached from a non-member row because those rows are gone, but `create-whs-invite` is unchanged and held for Ben's ruling.
- Public page on what clbhouz holds and how to have it removed.

## Suite, after this batch
Command: `bunx vitest run --shard=i/4 --maxWorkers=2 --reporter=json`, each quarter saved and committed alone (`s1.json`–`s4.json`).

| Quarter | Tests | Files | Failing |
|---|---|---|---|
| 1 | 3,484 | 291 | 0 |
| 2 | 3,615 | 291 | 0 |
| 3 | 3,709 | 291 | 0 |
| 4 | 3,867 | 289 | 0 |
| Total | 14,675 | 1,162 | 0 |

Against 14,656 / 1,160: +19 tests, +2 files; 19 added, 0 gone by name. `egFriendsDiscard.test.ts` 8 (previous batch), `egMemberFriendsOnly.test.ts` 11 (this batch). No existing test failed or was edited. Names in `reconciliation.json`.


---

# Addendum three, 15 Dec 2026: the privacy setting does not carry across

Ben's ruling supersedes "Privacy flag: its own batch" above. A member who joins clbhouz and connects has consented to clbhouz directly; clbhouz visibility is governed by clbhouz's own settings. No carry-across is to be built, and the setting is stored for no one.

- `upsertFriends` no longer names `friend_privacy_mode`.
- `sql/04b-privacy-setting.sql` clears what is held, with its own undo copy. Column drop waits on C9 with the other two.
- C8 in `01-read-only.sql` is no longer needed to decide anything.
