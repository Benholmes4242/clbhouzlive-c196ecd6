# England Golf integration — findings, 15 Dec 2026

Nothing was changed. No SQL was run (standing rule), so every statement about
the live database is marked **Not determined** with the read-only statement
that settles it. Repo migrations stop at 18 Sep 2026; anything Ben ran by hand
after that is not in the repo. No secret value is printed anywhere below.

The original five questions are not in the conversation I can read, so only
six to nine and the corrected three are answered here.

---

## Part A — Questions six to nine, and three corrected

### Six — what is in the vault secret: the member's England Golf password

It is the **password**, in full, as the member typed it. Not a token.

- `supabase/functions/connect-whs/index.ts:492-499` — step "6. Store the
  password in Vault": `storeVaultSecret(admin, body.password, …)`.
- `connect-whs/index.ts:135-157` — `storeVaultSecret` passes it to the
  `vault_create_secret` RPC as `new_secret`.
- `connect-whs/index.ts:525` and `:546` — the returned id is saved as
  `whs_connections.vault_secret_id`.
- `supabase/functions/_shared/eg-api.ts:837-853` — `decryptVaultSecret`,
  documented "Decrypt a Vault secret to recover the user's stored password".
- No member access token or refresh token is stored anywhere: the token from
  England Golf lives only in a local variable for one run (see eight).

Also stored in the clear beside it, in `whs_connections`: `membership_number`
(the England Golf user name, from the request body, `:524`/`:545`) and
`passport_id`. So the user name sits in a normal table and the password in the
vault; anyone able to read both can sign in to England Golf as that member.

The secret's description text contains the clbhouz user id and the passport id
(`connect-whs/index.ts:498`).

Not settled by the code: the bodies of `vault_create_secret`,
`vault_decrypt_secret` and `vault_delete_secret`, and who may execute them.
They are not in the repo. Read-only check:

```sql
select p.proname, p.prosecdef as security_definer,
       pg_get_function_identity_arguments(p.oid) as args,
       (select string_agg(r.rolname, ', ')
          from pg_roles r
         where has_function_privilege(r.oid, p.oid, 'EXECUTE')
           and r.rolname in ('anon','authenticated','service_role')) as can_execute
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('vault_create_secret','vault_decrypt_secret','vault_delete_secret');
```

If `can_execute` lists `anon` or `authenticated` for `vault_decrypt_secret`,
that is a far bigger finding than anything else in this report.

### Seven — where every value sent to England Golf comes from

Every outbound call goes through `call()` in `_shared/eg-api.ts:162-225`.
There are five endpoints in use and one defined but never called.

| Call | Value sent | Origin |
|---|---|---|
| `POST /auth/credentials-token` (`eg-api.ts:258-267`) | `userName`, `password` | **Connect:** the request body (`connect-whs/index.ts:353-369`, used at `:408`). This is client input, by necessity. **Every other caller:** `membership_number` from the `whs_connections` row and the password decrypted from that row's `vault_secret_id`. |
| same | bearer | `EG_PREAUTH_TOKEN` env secret (`eg-api.ts:84-102`, `:266`). |
| `GET /user/user-details` (`:310-316`) | nothing but the member token | Token from the call above. |
| `POST /mygolf/whs/list-scores` (`:370-389`) | `PassportId` | `conn.passport_id` (`whs-fetch-core.ts:137`). On connect it is `auth.decoded.passportId` (`connect-whs/index.ts:414`), read out of the token England Golf itself issued, never from the body, then passed at `:570`. |
| same | `PageNumber`, `PageSize` | Constants: page 1; 300 or 30 from `initial_sync_complete` (`whs-fetch-core.ts:82-84`). |
| `POST /mygolf/list-friends` (`:478-496`) | page 1, size 100, sort by Name | Constants (`whs-fetch-core.ts:141`). No id of any kind. |
| `GET /mygolf/score/{scoreId}` (`:442-451`) | `scoreId` | `whs_scores.upstream_score_id` for rows where `connection_id = conn.id` (`whs-fetch-core.ts:99-105`, `backfill-whs-holes/index.ts:87-93`). Those ids were written from that same connection's own list-scores response. |
| `POST /mygolf/whs/list-counted-period-scores/{passportId}` (`:400-415`) | — | **Defined, never called** anywhere in the repo. |

How each caller picks the connection row:

- `sync-whs-one/index.ts:49-54` — `.eq("user_id", user.id)`, where `user` is
  `auth.getUser()` on the caller's own session (`:24-36`). The request body is
  never read.
- `backfill-whs-holes/index.ts:76-81` — the same `.eq("user_id", user.id)`.
  The body is read only for `chain_position` (`:64-69`), a counter that is
  never sent to England Golf.
- `sync-whs-due/index.ts:160-167` — every due row, behind `CRON_SECRET`
  (`:112-122`). Query parameters `force`, `drain`, `includePoisoned` change
  which rows are due; none is sent to England Golf.
- `whs-sync-worker/index.ts:47-60` — rows claimed from the queue by
  `claim_whs_sync_batch`, behind `CRON_SECRET` (`_shared/whsQueueRuntime.ts:21-27`).
- `connect-whs` — no row exists yet; see the table.

So, outside connect, **no value sent to England Golf comes from client
input.** On connect the member supplies a user name and password, and the
passport id is taken from England Golf's answer, not from the member.

One related path takes a passport id from the client and makes **no** England
Golf call: `create-whs-invite/index.ts:69-93` accepts `invitee_passport_id`
and looks it up in the caller's own `whs_friends` (`connection_id = conn.id`).

### Three, corrected — what would have to change for cross-member access

Nothing in the code today lets one member request another's data. The
guarantee rests on these things, and it is thinner than it sounds:

1. **Two filters.** `sync-whs-one/index.ts:52` and
   `backfill-whs-holes/index.ts:79`, both `.eq("user_id", user.id)`. Both
   functions use the service-role client, so row-level security is not a
   second line of defence. Changing either line to read an id from the
   request body would be a **one-line change** and would let any signed-in
   member sync, and so read, another member's rounds. No test pins either
   line: the four tests that cover this code (`whsFetchCore13`,
   `whsReleaseStamp`, `whsReleaseModel15`, `courseMappingOnSync`) check
   storage and release, not whose row is chosen.
2. **The cron secret.** `sync-whs-due` and `whs-sync-worker` act on every
   member and both have `verify_jwt = false` (`supabase/config.toml:246-247`,
   `:285-286`). `CRON_SECRET` is the only gate, and both accept it as a
   `?secret=` query parameter as well as a header, so it can end up in
   request logs. They return counts, not rounds, so the exposure is "someone
   can trigger a sweep", not "someone can read data".
3. **The connect step.** A member who knows another person's England Golf
   user name and password can connect that account to their own clbhouz
   profile. The code cannot tell them apart; nor can England Golf's own app.
   The unique index on `(passport_id, provider)` (referred to at
   `disconnect-whs/index.ts:63`) stops the same passport being connected
   twice at once. **Not determined** from the repo: that the index is live.
4. **England Golf's own check.** Whether England Golf refuses a list-scores
   request whose `PassportId` differs from the token's owner is **not
   settled by the code** — we have only ever sent the member's own. If it
   does not refuse, the member token is broader than one member, and point 1
   is the only thing between a member and anyone's rounds.

Separate from cross-member access but the same class: the friends payload.
One member's sync writes other people's names, clubs, handicaps and last
round into clbhouz (`eg-api.ts:803-835`). That is Part B.

### Eight — re-exchanged every time; no member token is stored

Every sync signs in again with the stored user name and password.

- `eg-api.ts:254-267` — "The JWT cannot be reused after it's used — every
  sync re-authenticates."
- Callers: `sync-whs-one/index.ts:73-80`, `sync-whs-due/syncConnection.ts:97-108`,
  `whs-sync-worker/syncConnection.ts:89-100`, `backfill-whs-holes/index.ts:112-113`,
  `connect-whs/index.ts:407-409`.
- The member token is a local variable for the run and is never written.

`EG_PREAUTH_TOKEN` is the bearer on that sign-in call and on nothing else
(`eg-api.ts:146` "either the pre-auth token (login only) or the user JWT
(everything else)", and `:266`). It is one app-level token, captured by hand
from the England Golf iOS app and refreshed about every ten hours
(`eg-api.ts:78-79`). Because every sync must sign in, and every sign-in needs
that one token, its lapse stops every member at once, not only Ben. The code
knows this: both scheduled jobs abort before touching any member
(`_shared/eg-preauth-guard.ts:14-22`, `sync-whs-due/index.ts:129-142`,
`whs-sync-worker/index.ts:32-36`), and a lapse mid-run leaves rows untouched.

Two things worth saying to England Golf plainly, because the code says them:
the requests present themselves as the England Golf iOS app
(`eg-api.ts:23-31`, a fixed app client id, platform and user agent), and the
comment at `:81-82` records an intention to extract a signing secret from the
iOS app binary. Neither is a credential stored per member; both describe how
clbhouz reaches the API at all.

### Nine — where the outbound calls live

One module: `supabase/functions/_shared/eg-api.ts`. `EG_BASE` (`:21`) appears
in no other file, and nothing in `src/` calls the API host (the app only opens
two public englandgolf.org web pages). Every request passes through `call()`
(`:162-225`): 20-second ceiling, no retry inside it.

| Endpoint | Function | Called from |
|---|---|---|
| credentials-token | `egAuth` `:258` | connect-whs `:408`; sync-whs-one `:80`; sync-whs-due/syncConnection `:108`; whs-sync-worker/syncConnection `:100`; backfill-whs-holes `:113` |
| user-details | `egGetUserDetails` `:310` | connect-whs `:469`; whs-fetch-core `:136` |
| list-scores | `egListScores` `:370` | whs-fetch-core `:137` only |
| list-friends | `egListFriends` `:478` | whs-fetch-core `:141` only |
| score/{id} | `egGetScorecard` `:442` | `enrichScoresWithHoles` `:895`, reached from whs-fetch-core `:107` and backfill-whs-holes `:127` |
| list-counted-period-scores | `egListCountedScores` `:400` | nothing |

`whs-fetch-core.ts` is the shared round fetch used by connect-whs,
sync-whs-one, sync-whs-due and whs-sync-worker (`:128-189`).

Refresh and retry paths:

- **No token refresh exists.** There is nothing to refresh; see eight.
- `connect-whs/attemptRules.ts:36-52` — `withOneAuthRetry`: one repeat of the
  sign-in on a transient failure, so a connect can send the password twice.
- `sync-whs-due/syncConnection.ts:161` — the drain pass, a larger run of
  score/{id} calls with the same token.
- `backfill-whs-holes` — chains itself up to 20 times (`:40-41`); each link
  signs in again.
- Failed scheduled syncs are retried on backoff (`sync-whs-due/syncConnection.ts:74-85`)
  and stale queue claims are re-claimed; each retry is a fresh sign-in.
- `whs-release`, `whs-sync-enqueue`, `whs-sync-prune`, `disconnect-whs`,
  `delete-whs-data`, `create-whs-invite`: no England Golf call.

---

## Part B — Piece one: readers found, and why nothing was changed

### B1. The brief's premise does not match the code

Brief: "Change the sync so a friend handicap snapshot is written ONLY where…"

Code: **the sync does not write `whs_friend_handicap_snapshots`.** No edge
function and no app code names the table. The sync writes `whs_friends`
(`eg-api.ts:803-835`); the snapshot row is written by a database trigger on
that table, `log_friend_handicap_snapshot()` (recorded in
`GAMIFIED_HANDICAP_AUDIT.md:106`). The trigger's body is not in the repo.

So "filter at the write" is a database change, and that is SQL for Ben, not an
edit to the sync. The two routes:

- **(a) Guard on the history table** — a before-insert-or-update guard on
  `whs_friend_handicap_snapshots` that discards any row whose
  `friend_passport_id` has no active connection. Needs no knowledge of the
  existing trigger's body; undo is dropping the guard.
- **(b) Rewrite `log_friend_handicap_snapshot()`** with the same test. Needs
  the live body first.

I recommend (a). Either way I need the live definitions before writing the
statement, so it reaches Ben with nothing assumed:

```sql
select pg_get_functiondef(p.oid)
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname = 'log_friend_handicap_snapshot';

select c.relname as on_table, t.tgname, pg_get_triggerdef(t.oid)
  from pg_trigger t join pg_class c on c.oid = t.tgrelid
 where not t.tgisinternal
   and c.relname in ('whs_friends','whs_friend_handicap_snapshots');

select conname, pg_get_constraintdef(oid)
  from pg_constraint
 where conrelid = 'public.whs_friend_handicap_snapshots'::regclass;
```

### B2. The brief's second premise: "not retained anywhere"

Brief: "Everything else from the friends payload is used in memory for
whatever the current request needs and then dropped. Do not write it to any
other table instead: the point is that it is not retained anywhere."

Code: two other tables retain non-member friends today.

1. **`whs_friends`** — one row per friend per connection, overwritten each
   sync: name, gender, home club, current handicap, photo address, privacy
   mode, and their last round's date, course and adjusted gross
   (`eg-api.ts:811-824`). Not a time series, but it is retention, and it is
   what the Friends leaderboard, the invite flow and the member-tap sheet
   read. Taken literally, the brief's sentence removes non-member friends
   from the app altogether. The brief's opening says displaying a friend's
   handicap is defensible. These two cannot both hold.
2. **`whs_friend_leaderboard_snapshots`** — **a second handicap time
   series.** `snapshot-friend-leaderboard/index.ts:142-155` writes, every
   night, one row per friend per member with that friend's `handicap_index`
   and rank, for members and non-members alike, and keeps 90 days
   (`:18`, `:168-175`). It is keyed by `friend_row_id`, not passport id, so
   the delete in piece two as specified would not touch it. It feeds the rank
   movement chips and the weekly banner (`src/lib/whs/hooks.ts:415`, `:441`).

Both need a ruling before piece one is written; they change what "the write
filter" has to cover.

### B3. Readers of `whs_friend_handicap_snapshots`

**In the repo there is exactly one reader.**

- **`get_friend_leaderboard(p_user_id)`** — latest definition in
  `supabase/migrations/20260612095604_…sql:1-90`. For every row of the
  member's circle it looks up the newest snapshot at least 30 days old
  (`:63-70`) and returns `handicap_30d_ago` and `handicap_30d_delta`
  (`:71-81`).

Where those two values go:

| Consumer | What it shows | After only member friends remain |
|---|---|---|
| Friends leaderboard rows — `LeaderboardRow.tsx:134-138`, `CircleRow.tsx:56` (via `src/lib/whs/api.ts:1061-1080`) | A flame beside anyone whose handicap fell by 0.5 or more in 30 days. The 30-day figure itself is never printed. | Non-member friends never get the flame. Member friends and the member's own row are unchanged. |
| `generate-handicap-insights/index.ts:627-641` | Picks a "hot streak" friend for the member's written insight, named with the size of the drop. | Only member friends can be named. |
| `snapshot-friend-leaderboard/index.ts:132` | Calls the same function but reads only the current handicap and last-played date. | No change. |

**This is the decision the brief asks for before the data goes:** the flame
and the hot-streak insight are shown today for non-member friends. They do
not print the history, but they are derived from it.

Not readers, checked:

- `gam_friend_handicap_leaderboard_view` — every repo definition reads member
  profiles and gamification totals; none names the snapshot table.
- `whs_friend_matches`, `whs_friend_window_rankings` (views) — read
  `whs_friends` and `whs_scores`, not the snapshot table.
- App code (`src/`) — no direct read.

**Not determined:** readers that exist only in the live database. Read-only:

```sql
select 'function' as kind, n.nspname || '.' || p.proname as name
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where p.prosrc ilike '%whs_friend_handicap_snapshots%'
union all
select 'view', schemaname || '.' || viewname
  from pg_views where definition ilike '%whs_friend_handicap_snapshots%'
union all
select 'materialized view', schemaname || '.' || matviewname
  from pg_matviews where definition ilike '%whs_friend_handicap_snapshots%'
order by 1, 2;
```

Expected from the repo: `public.get_friend_leaderboard` and
`public.log_friend_handicap_snapshot`, nothing else. Any other name is a
reader I have not accounted for.

### B4. One thing the write filter must get right

"Active, non-deleted `whs_connections` row" — in the code "non-deleted" is
`deleted_at is null` (`sync-whs-due/index.ts:163`, `connect-whs/index.ts:381`).
There is no separate "active" column in any query I can find. I will use
`deleted_at is null and provider = 'england_golf'` unless Ben says otherwise.
A member who disconnects therefore stops having history written from that
moment, and under piece two their rows in this table would go too.

---

## Part C — Piece two: held

Not written. The brief orders it after piece one is deployed and the readers
are known, and neither is true yet. One point for when it is written: an undo
for a delete means keeping a copy of the rows, which is the retention the
delete exists to end. The undo will need a stated lifetime.

---

## Part D — Piece three: the three functions with key literals

**Have they errored since 10 December: Not determined.** I ran no SQL, and
the function logs I can read hold no entries at all for the two receiving
functions I could identify (`generate-course-mood-blurb`,
`friend-content-recompute`) — which fits a short log window as well as it fits
"never arrives", so it proves nothing.

What the repo shows:

- `notify_friend_content_recompute` and `refresh_expired_course_mood_blurbs`
  are **not in the repo at all**. Their live bodies are unknown to me.
- `trigger_watch_editorial_blurb_refresh` is in
  `supabase/migrations/20260422174809_…sql:446-490`. It posts to
  `generate-course-mood-blurb` with a key literal in the Authorization
  header. In the repo's copy that literal is the **public (anon) key, not
  the service-role key** — it is identical to the key the app ships in the
  browser. The live body may differ.
- Neither receiving function checks its caller in its own code; both rely on
  the platform accepting the key. So if the literal is dead, the call is
  refused before the function runs and nothing is logged by the function —
  consistent with "failing silently".
- Whether the 10 December rotation killed an anon literal depends on what was
  rotated: rotating the signing secret invalidates the anon key as well as the
  service-role key; replacing only the service-role key does not.

Statements that settle it (read-only; the first prints no key):

```sql
select p.proname,
       case when p.prosrc ~ 'eyJ[A-Za-z0-9_-]+\.' then 'embeds a key literal'
            when p.prosrc ilike '%vault.decrypted_secrets%' then 'reads the vault'
            else 'neither' end as key_source,
       (regexp_match(p.prosrc, 'functions/v1/([a-z0-9-]+)'))[1] as calls
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('notify_friend_content_recompute',
                     'refresh_expired_course_mood_blurbs',
                     'trigger_watch_editorial_blurb_refresh');

select status_code, count(*), min(created) as first_seen, max(created) as last_seen
  from net._http_response
 group by status_code
 order by status_code;
```

The second shows every outbound call's result, but only for as long as the
database keeps them (hours by default), so it can show "failing now", not
"failing since the 10th". A run of 401s there is the answer.

The move to the vault is its own batch, as the brief says. I will write it
once the first statement's result is back, because I will not rewrite two
functions whose bodies I have never seen.

---

## Waiting on

1. The flame and hot-streak insight for non-member friends (B3).
2. Whether `whs_friends` and `whs_friend_leaderboard_snapshots` are in scope (B2).
3. Route (a) or (b) for the write filter, and the three results in B1.
4. The results of the reader query (B3) and the two in Part D.
5. The original five questions, re-sent.


---

# Correction, 15 Dec 2026: how the friends list reaches clbhouz

An earlier account, which may already have gone to England Golf, said the friends list arrives with the dashboard response and that clbhouz cannot stop England Golf sending it. That is wrong. The accurate account:

**clbhouz requests each member's friends list on every sync, in order to identify which of their friends are also clbhouz members, and discards every non-member before anything is stored, logged or shown.**

- It is a separate request clbhouz makes: `POST /api/v1/mygolf/list-friends`, page 1, first 100 friends, sorted by name (`whs-fetch-core.ts`, through `egListFriends` in `_shared/eg-api.ts`). clbhouz is asking, not passively receiving.
- The request sends no golfer's id; England Golf answers for whoever the member's own sign-in token belongs to.
- The request is kept because England Golf offers no way to ask for only the friends who are clbhouz members. The filtering therefore has to happen on our side, and it happens once, at the point of receipt, failing closed.
- Until `sql/02-delete-non-members.sql` and `sql/05-finish.sql` have both been run, "stored nowhere" is true of new data only: rows written before 15 Dec 2026 are still held.


---

# Urgent answer, 15 Dec 2026: what the vault secret holds

Re-read from the code today. No secret value and no function body is printed.

**The secret referenced by `whs_connections.vault_secret_id` is the member's England Golf password, as typed.** It is not an access token and not a refresh token. No member token of any kind is stored.

- `connect-whs/index.ts:492-499`, step "6. Store the password in Vault": `storeVaultSecret(admin, body.password, …)`; the returned id is written to `vault_secret_id` at `:525` and `:546`.
- `_shared/eg-api.ts:900-907`, `decryptVaultSecret`: "Decrypt a Vault secret to recover the user's stored password".
- Every reader assigns the result to a variable named `password` and passes it to the sign-in call with `membership_number`: `sync-whs-one/index.ts:73,80`, `sync-whs-due/syncConnection.ts:97,108`, `whs-sync-worker/syncConnection.ts:89,100`, `backfill-whs-holes/index.ts:112-113`.
- `sync-whs-one/index.ts:101` tells the member "Your stored England Golf password no longer works."

So of the two external statements, "go into a Supabase vault" is true and "never get stored by us" is not. The membership number (the user name) sits beside it in the clear in `whs_connections`.

**On a routine sync the password is re-sent every time.** `egAuth` (`eg-api.ts:255-267`) posts `userName` and `password` to `/api/v1/auth/credentials-token`; its comment says the token cannot be reused, and every caller above calls it once per run. No stored token is reused, because none is stored. With four scheduled syncs a day that is at least four transmissions per member per day, plus any refresh the member asks for and the hole-detail backfill.

**Removal.** The secret is deleted on disconnect (`disconnect-whs/index.ts:80`), on deleting England Golf data (`delete-whs-data/index.ts:80`) and on account deletion (`delete-account/index.ts:527`). In all three a failed delete is logged and ignored, so an orphaned secret is possible; whether any exist is a database question.

**Not determined from the repo:** the bodies and grants of `vault_create_secret`, `vault_decrypt_secret` and `vault_delete_secret` (statement under "Six" above), and the number of connected members.

The statement for England Golf is `statement-for-england-golf.md` in this folder.


## Round 3 (15 Dec 2026): sign-in again, guarantee checks, vault hardening

- **Sign in again** (shown when England Golf turns away the saved password) opened the Disconnect sheet. It now opens the sign-in form. `connect-whs` no longer refuses a connected member: after England Golf accepts the new password **for the same golfer id**, the connection is pointed at the new vault entry, its failure state is cleared, and the old entry is destroyed. A different golfer is refused (`account_mismatch`). No import is re-run and the member's handicap-chip choice is not touched.
- **Cross-member guarantees pinned** by `src/test/egCrossMemberGuards.test.ts` (9): `sync-whs-one` and `backfill-whs-holes` take the member only from the verified session, select the connection by that id, decrypt only that row's entry, and read no id from the request. Verified by breaking the line and watching the check fail.
- **Vault delete failures are not logged at all**, not merely swallowed: the client returns the failure instead of throwing and the return value is never read (`disconnect-whs:78-84`, `delete-whs-data:77-84`, `delete-account:525-529`). Disconnect clears the reference before trying the delete. Proposal and the orphan count are in `hardening-proposal.md` and `sql/06-vault-read-only.sql`.
- **The vault entry's label is not encrypted and names the member and the golfer**: `WHS credential for Clbhouz user {id} / passport {id}` (`connect-whs`, step 6).
- **Backfill signs in once per chain link**, up to 20 times after one connect.
- **Member sign-in lifetime**: not measured before today. `egAuth` now logs `eg_member_token_lifetime` (seconds only).
- **"Partnership agreed"**: France and United States only, on the first sign-in handicap step. See `partnership-label.md`.
- Drafts for the three legal documents: `legal-wording-draft.md`. The "who can decrypt" sentence is held for V1 to V4 of `sql/06-vault-read-only.sql`.
- The correction that clbhouz *asks for* the friends list is carried in the statement for England Golf ("Request 5 is something clbhouz asks for; it is not sent unprompted."). The line about clbhouz asking for its own credentials is **not** added: it waits for Ben to confirm he has asked.
