# Brief 248 — Honours live wording, club welcome sheet, three security items
- [x] Top coach and golfer status wording with no quarter; claimed welcome sheet; audio-proxy key rule (deployed); Discover timing listener in development only.
- [x] Suite 16,595 tests / 1,235 files / 0 failed (before 16,563 / 1,234; +32 brief248). Nine approved lines changed in brief245.test.tsx.
- [x] Sportradar finding ignored with Ben's reason.
- [ ] user_season_stats / decrement_slots_if_available: ignore with Ben's reason only if still listed after the next scan.
- [ ] Real signed-in checks need Ben's session.

# Brief 247 — Honours Phase 6: courses and clubs
- [x] Course hero line, list plates (nine components), course card, Insights rating status, club moment, business Activity rows built in src/features/course-status.
- [x] Fourteen fixture states pass in the browser; screenshots beside the mock saved.
- [x] Rulings of 22 Dec applied: club profile line wired, plate back on the rail cards, process-push-queue deployed. Suite 16,563 tests / 1,234 files / 0 failed (+2 in brief247.test.ts).
- [x] Full suite, four parts each saved before the next: 16,561 tests / 1,234 files / 0 failed (before 16,507 / 1,233); +53 brief247, +1 generated weight-sweep case. No existing test changed.
- [ ] STOP item 4: honoursPhase3.test.tsx:181 keeps `statusLine` out of the business hero; club profile line built, not wired.
- [ ] STOP item 2: brief207.test.tsx:103 and :136 pin the rail cards' requests; plate held off Picked for you / Further afield cards.
- [ ] Push route for the two club types is in source, not deployed (Ben deploys).
- [ ] Real signed-in club checks (team read, moment, Activity row, share sheet) need Ben's session.

# Brief 246 — pros open on Overview
- [x] Shared tab/default rules and creator skeleton use verified pro identity.
- [x] Three fixture tab bars checked and screenshots inspected; Overview/Videos taps pass.
- [x] Approved setup-only scroll stand-in and separate pro-read first-paint hold written; no existing assertion changed.
- [x] Rulings 2: ResizeObserver saved/assigned/restored locally; pending tab bar stays mounted, hidden and inert. Focused 114/114 passed.
- [x] Four sequential full-suite parts saved before the next: 16,507 tests / 1,233 files / 0 failed (before 16,484 / 1,232); +23 solely brief246. Build OK; report updated. Screenshots not requested this round.

# Brief 245 — approved rulings applied
- [x] Rulings 1–4: pro order, pro Overviews, separate Top coach hero branch, fixed three-kind Closest next; golfer status gate unchanged.
- [x] Full suite: 16,484 tests / 1,232 files / 0 failed; four sequential runner commits, each before the next.
- [x] TypeScript passes; nine fixture states pass, refreshed states 1/3/4/6 inspected; revised report saved.
- [ ] Item 5: re-ignore refused as already ignored; replacement reason not recorded.
- [ ] Real signed-in pro profile actions, Add a golfer saves and device first-paint checks need Ben's session/device.

# Brief 241 — final ruling and report
- [x] Exactly four authorised read-count exclusions changed; expected counts and test names unchanged.
- [x] Four sequential suite parts committed before the next: 16,428 tests / 1,230 files / 0 failed.
- [x] TypeScript passed; four fixture screenshot scenarios passed; final report and full source-surface inventory saved.
- [ ] Real signed-in video upload, msg_send acceptance and playback need Ben's preview session; no database action, deployment or publishing performed.

# Five rulings, 21:41 — suite verified; release held
- [x] Sign-in helper history traced from the repository: five functions carried the faulty check before today (three since 19 Aug, one since 30 Oct, one since 11 Dec); 34 gained it today from 18:04. Reported to Ben.
- [x] No type constraint tonight. Edge list (11) kept; Ben's eight database-written types listed apart as inferred; all three audiences recorded. Ben: paste the nine writer bodies tomorrow (statement in chat).
- [x] Consent record holds the text read from the screen; the server accepts only the sentence, or the sentence plus Ben's extra line.
- [x] Retry rows write retry_of / ladder / rung with Ben's labels; a tap opens a 'pending' row, 'started' once details arrive. Ben: run the three-column alter before connect-whs is deployed.
- [x] Full suite: 16,110 tests / 1,214 files / 0 failing, against 16,094 / 1,213. +16 solely in fiveRulings2141.test.ts; one authorised connectFirstTap rename has no count delta. All four parts committed separately before the next started; latest build OK.
- [ ] Housekeeping: delete echo-intelligence-v2, function and endpoint together (retired Echo; its sign-in call cannot work on its pinned client).
- [ ] Not deployed: connect-whs, whs-record-consent. Email and push for System notices still not wired.

# Admin alert delivery — highest priority
- [x] Ben chose “System notices”; update the visible labels and rerun the unchanged vocabulary test. No test exception authorised.
- [x] Email destination confirmed: support@clbhouz.co.uk. Delivery remains inactive.
- [x] Full-admin read-only list and severity policy written; 36 focused checks pass; browser example-data render/error/retry pass. Email and push are NOT wired.
- [ ] Admin list is the durable record; every alert also emails Ben; push only urgent security guard, sync/connect and credential-deletion failures. Inspect current storage and delivery, then wire without unverified stored values.
- [x] Ben's results (21:17): admin_notifications has a primary key only; one type ever written (verification_request, audience all, 36 rows). List shows every audience; permitted types in one list (ALERT_TYPES).
- [x] Shared sign-in helper: getClaims did not exist on the pinned client and refused every signed-in caller. Now getUser(jwt); 39 functions redeployed 21:23; public-key callers still get 401. Signed-in success NOT verified from here.
- [x] Consent line for background retries added, off until they run. Connect wording settled in the 21:00 reply.
- [x] Superseded 21:41: the type constraint sent earlier is withdrawn (it named eleven types; database functions write eight more). Do not run it.
- [x] Reported to Ben: echo-intelligence-v2 pins a client without getClaims too (Echo is retired); connect retry rows name three columns that do not exist (connect-whs/index.ts:267, pinned by connectLadder.test.ts:107).
- [x] Connect first-tap quarter 2 saved separately: 3,944 passed / 1 failed / 303 files; quarters 3–4 not run.
- [x] Connect first-tap quarter 1: 3,839 tests / 303 files / 0 failures; save and commit before quarter 2.
- [x] Complete suite after all edits: 16,081 tests / 1,212 files / 0 failing (3,839 + 3,945 + 4,155 + 4,142), against 16,038 / 1,209. +43 in three new files, no existing test changed. Quarters committed separately.

- [x] Latest complete suite: 16,094 tests / 1,213 files / 0 failures; +13 solely in threeThings2117.test.ts against 16,081 / 1,212. Earlier +16 claim corrected. Runner final condition caused exit 1, not tests. Records recovered in four separate commits after the run; inter-part persistence exception disclosed. Explicit typecheck passes.

# Connect-flow retry brief — release held
- [x] In-session retries written; 19 new checks and 81 focused checks passed. Full suite: 16,038 tests / 1,209 files / 0 failures, against 16,019 / 1,208. No existing tests changed.
- [x] Four passing quarter records recovered and committed separately after the run; they were not committed between quarters as required. Report: .lovable/reports/connect-ladder/report.md.
- [x] Ben ruled at 20:26 UTC: session waits 2/5/15/25 seconds, expressed as approximate elapsed retries at 2/7/22/47 seconds. Background offsets alone use the original attempt; current waits already match.
- [x] Ben ruled at 20:27 UTC: fourteen retries plus the original tap, fifteen attempts total. Keep all four session and ten background rungs.
- [x] Ben ruled at 21:05 UTC: keep the signed-off in-progress screen headed “Pulling your record.”; “Connecting your handicap…” is reserved for a short status later.
- [x] Background gate corrected to the ruled twelve-hour end with a regression (connectReply2100.test.ts, 7 checks): the 12-hour rung is scheduled on or before the cap and never after it.
- [ ] Ben: supply the pending-connect store/attempt-column definitions and current consent-table definition/error; no SQL run or migration written.
- [x] Ben supplied all consent/pending/success/terminal/token-gap wording; constants and disabled consent addition written. Existing legally operative consent text remains unchanged.
- [x] Ben ruled 21:41: record the extra line when shown; change the retry insert and its assertion.
- [ ] Background execution, cancellation, concurrency, vault cleanup, both-screen pending presentation, success push, existing-connection action guard and live checks remain unfinished. No deployment or publishing.

# Brief 228 — every server function checks who is calling
- [x] Steps 1 to 6 built with Ben's four rulings; 81 functions deployed; no SQL, no migration, no existing test edited.
- [x] Full suite 16,019 / 1,208 / 0 failing (+143 new checks in two new files); quarters committed separately; report in .lovable/reports/brief228/report.md.
- [x] Live: 72 of 73 functions answer 401/403 to no sign-in, the public key and a wrong secret; upload-player-headshot answers 500 from its unchanged check.
- [ ] Ben: 7a signed-in/guest/admin/internal columns, 7f scheduled jobs and 7g app walk need his session, the secret and a device.
- [ ] Waits on Ben: a table for stored course quotes (5k); share-card ownership (5h) and a drafts folder (5g) do not exist in the data.

# Brief 227 — first-paint ruling verified
- [x] Status marks, sheets, owner next-line states and notification paths written; all 73 new focused checks pass; mock-data browser checks at 390/320px completed.
- [x] Quarters 1–3 preserved in separate commits: 3,785 + 3,849 + 4,144 checks; quarter 3 has two failures in profile106.test.tsx:99 and :102, both "No QueryClient set, use QueryClientProvider to set one".
- [x] Ben authorised the test setup correction: real QueryClientProvider per mount and an isolated status-read response; existing assertions and all 52 cases stay unchanged.
- [x] Approved setup-only restart: 15,858 checks / 1,205 files / 0 failing; all four quarters committed separately. Deployment of process-push-queue and gam-notifications-dispatcher succeeded.
- [x] Independent review found status-refresh ordering and competing tab scrolling; both corrected. Three new regressions pass; honours/profile focused run 222/222, existing assertions untouched.
- [x] Final four sequential quarters after review: 3,785 + 3,849 + 4,144 + 4,083 = 15,861 checks / 1,205 files / 0 failing; every JSON committed separately. TypeScript/build OK; final report and per-file reconciliation saved.
- [x] Ben ruled: parallel profile/status reads, readiness waits for settlement or 800ms from profile ready, and no later insertion that visit. No reserved space or placeholder.
- [x] First-paint gate and all three review corrections verified: 185/185 focused checks; eight real-band browser scenarios at 390px/320px stayed at exactly their first-paint heights, including late results and refetches. Next-visit recovery checked.
- [x] Final first-paint suite: 3,785 + 3,856 + 4,145 + 4,090 = 15,876 checks / 1,206 files / 0 failing; all quarters committed separately. +15 solely from statusHeroReady.test.tsx; no existing cases removed or renamed. Report reconciled.
- [ ] Live signed-in status reads, mark-seen and push delivery remain unverified.

# Brief 225 — Honours Phase 2
- [x] Golfer section, honour sheets, earned moment, Activity/push routes and settings category; 93 new checks.
- [x] Cold-start sheet-stacking review finding fixed and checked at 390/320px with example responses.
- [x] Four separately committed suite quarters: 15,783 / 1,203 / 0 failing / 0 uncaught; +93 new cases, +1 parity fixture, +1 generated folder-weight check. Final TypeScript check exits 0.
- [ ] Ben rules on six brief/mock differences in the question card; no absent named-round/par/strokes data invented.
- [x] Push worker deployed after passing suite verification; no app publishing or live-push exercise.
- [ ] Signed-in device/read/write verification needs Ben's session/device; example-data checks are not live-member checks.

# Security, 20 Dec 2026

Done: account deletion refuses when the connection cannot be read; no Sync now while still trying; friend-content-recompute endpoint removed.

Waiting on Ben:
- Definitions pasted (RD-4) before 8a, 8b, 8c and 8d can be written.
- A ruling on where admins see alerts: no screen reads admin_notifications.
- NF-3 and UQ-0 to run.

Queued, unchanged: switch of the seven server functions onto whs_connection_secrets; encryption of passport_id and membership_number; legacy key migration; housekeeping batch; log visibility.

# Security rulings of 19 Dec 2026
- [x] Sync alert at 3, park at 10 failures or seven days; the two ruled messages.
- [x] Every password-removal path reads the answer; connect's clean-ups are recorded for retry.
- [x] Findings recorded in .lovable/reports/security-19dec/report.md (logs absent; whs_friend_matches load-bearing).
- [ ] Ben runs VD-0 and PK-0 (do the two tables accept the new source and status words).
- [ ] Ben runs the six drops, the two revokes, the search_path pin, DP-1, DG-1.
- [ ] Ben pastes the definitions of get_relationship_statuses, get_top100_friends_snapshot, nearby_golfers and user_is_conversation_participant (key-literal guard on) so the caller tests and the rewrite can be written.
- [ ] Ben runs NF-2 then NF-3; then delete the friend-content-recompute endpoint in the same change.
- [ ] Part 5: VS-1 side table, switch the seven server functions, encrypt passport_id and membership_number, then the view grant.
- [ ] "Sync now" in the still-trying state: kept, unanswered.
- [ ] Log access needs its own fix.

# Brief 223 — complete
- [x] Rulings applied: 15,649 checks / 1,200 files / 0 failing / 0 uncaught errors.
- [ ] Signed-in + animation and a place video card not yet seen on a device.

# Brief 222 — complete
- [x] Rulings 1 to 4 applied: 15,592 checks / 1,199 files / 0 failing / 0 uncaught errors.
- [ ] Suite isolation (live database requests from checks): waits on a separate brief; input is .lovable/reviews/suite-isolation-audit.md.

# Briefs 219 and 220 — current stops
- [x] Brief 219 implemented; four quarters: 15,414 / 1,195 / 1 failing; +22 checks in brief219 only.
- [ ] Ben: approve the exact Brief 219 proposed test diff and resolve its outstanding rulings.
- [x] Brief 220 implemented; all 37 new checks pass; four quarters preserved separately: 15,451 / 1,196 / 29 failing.
- [ ] STOP: 28 additional failures in eight existing files; no existing checks changed; named runner errors and reconciliation in Brief 220 report.
- [ ] Ben: resolve Scheduled P5 brief/mock conflict and the seven previously reported interpretations.
- [ ] Signed-in app/device verification remains unavailable here; no deployment or database action.

# Lost round courses (18 Dec 2026)
- [x] Writers of rounds named; which column each stage reads; tie surfaces read. Report updated.
- [ ] Waits on Ben: W1 (who wrote 04:32), restore dry run then write, detector statements, E1 (the 19 courses).
- [x] Never-blank and dependent-round failed-write rule built ahead of D1/D2/D3; full suite 15,315 / 1,189 / 0 failing; final typecheck exit 0.
- [ ] After the restore: D2 at seven, then D1 and D3.

# Brief 215b/215c — approved test rulings
- [x] Both approved diffs applied exactly; no other test changes.
- [x] Four shards, each committed; 15,259 / 1,186, 14 failing (consent only); previous run under brief215c/before-edits/.

# Brief 215c — pros and clubs, finishing touches
- [x] §1 no loading section, §2 logo fallback, §3 Find your club states, §4 hero line reserved; 11 new checks.
- [x] Four shards, each committed; 15,260 / 1,186, 17 failing (14 consent + 3 old Brief 215 checks awaiting approval).
- [x] Waits on Ben: .lovable/reviews/brief215c/proposed-test-edits.diff (delete old 1f check) and the 215b diff.

# Brief 215b — two same-moment fixes
- [x] §0 cancel_club_pro_request confirmed in the live schema types.
- [x] §1 Cancel uses the new function; §2 refresh on refusal; 8 new checks.
- [x] Four shards, each committed; 15,249 / 1,186, 16 failing (14 consent + 2 old Cancel assertions).
- [x] Waits on Ben: approval of .lovable/reviews/brief215b/proposed-test-edits.diff (2 old Cancel assertions).

# Brief 215 — approved test ruling
- [x] Apply the approved brief168.test.tsx diff exactly; no other test changes.
- [x] Four sequential shards saved under before-edits/, each committed before the next.
- [x] Reconciled 15,241 / 1,186 / 14 failing, all permitted consent checks; brief168 and all 73 brief215 checks pass. Report and every added case name saved.

# Brief 212 — remove LIV from the app
- [x] Built §1–§3, brief212.test.tsx (27), functions deployed. Suite 15,021 / 1,178, 5 failing (expected LIV checks).
- [x] Approved diff applied byte for byte; photos, inert recap/field names and 10 new checks; re-run 15,031 / 1,178, 0 failing.
- [x] tourMap.ts type strict again.
- [ ] Ben (SQL): delete the 67 LIV rows in tour_season_rankings. (No LIV job is scheduled; nothing to pause.)

# Brief 211 — stale tour on the Command centre and Tour data
- [x] §1 Tours cell, §2 Season rankings rule, §3 LIV list, §4 brief211.test.tsx (18).
- [x] Four quarters: 14,977 / 1,176 → 14,995 / 1,177, 29 failing, all adminCommandCentreV3.test.tsx (predicted).
- [x] Approved diff applied byte for byte; re-run 14,995 / 1,177, 0 failing.
- [ ] Ben: look at the live Command centre and Tour data row (needs a full-admin sign-in).

# Brief 210 — DP World standings from the rankings page
- [x] §1 fetch, extraction, season guard; §3 brief210.test.ts (32); deployed; §4 both runs stored (2027 128 rows, 2026 221 rows, McIlroy first); overview checked on screen.
- [x] Four quarters, each JSON committed alone: 14,945 / 1,175 → 14,977 / 1,176, 0 failing, sole delta brief210 +32/+1.
- [x] §2 ruled 16 Dec: alert write stays; Ben surfaces a stale tour by his own SQL; nothing more built. Health job description reworded to "rankings page".

# Briefs 208, 208 addendum and 209 — one four-quarter run covers all three
- [x] Brief 208 §1–§11 built (f337df2c5f); nearby checks 3,991 / 268, 0 failing.
- [x] Addendum §2.7 (already liked / already unliked) and §13 (final standings refresh, pending champion card) built and the job deployed (69f9fceea0); brief208.test.tsx 49 → 67.
- [x] Brief 209 tile, row and small button without amber (287c173381); brief209.test.tsx 47; Ben ruled dim only, no shrink.
- [x] Ben approved the Brief 21 replacement; applied as saved. Course search empty-state pin made white (+1 check).
- [x] Four quarters, each JSON committed alone: 14,944 / 1,175 (1 failing) → 14,945 / 1,175, 0 failing; earlier run under before-edits/.
- [x] Stored euro 2026 now McIlroy, Chacarra, Hatton (fetched 16 Dec 15:13 UTC) via Brief 210.
- [ ] Ben: signed-in device check of the search overlay, course search sheet and both home club pickers (no signed-in session is available to me on this project).

# Brief 199 — Edit business Profile audit and §12 club address addendum
- [x] §1–§11 built; 39 new tests passed before §12; typecheck exit 0; preview build OK.
- [x] §12 built: club-linked Address and Map pin open and save; Name alone stays read-only with From your club; brief199 club-linked case added.
- [x] Ben approved all 13 reviewed replacements in four existing files (17 cases changed without rename, four renamed, none removed); applied exactly in ae6c376d97. Related 257/257 across 14 files.
- [x] Four sequential quarters pass and each JSON committed alone: 3,423 / 3,604 / 3,653 / 3,802. Reconciled 14,442 / 1,153 → 14,482 / 1,154 solely brief199 +40/+1; four approved renames, no removals. Typecheck 0; preview build OK.
- [ ] Ben: signed-in phone verification, including a real club address and pin correction.

# Brief 195 — Insights: split shares and flush course link
- [x] Front-end fixes: largest-remainder split shares and `.ins-linkr` padding `12px 0 0`; brief195.test.tsx 13/13.
- [x] Ben approved the one-line Brief 194 course-share assertion correction; no other existing test edited.
- [x] Related 266/266 (12 files); four separately committed quarters pass. Reconciled 14,339 / 1,150 → 14,352 / 1,151, solely brief195 +13/+1; report in .lovable/reports/brief195/. Typecheck passes.
- [ ] Ben: signed-in phone verification of both fixes.

# Brief 194 — Insights page redesign (phase two); brief and mock saved in .lovable/reports/brief194/
- [x] §0–§10 built against insights_page_mock.html: headline, From seen to acted with shares, one Profile visits card, Your posts with tiles, Your followers with Who they are, Reviews, On the course, one post button, loading shapes. New brief194.test.tsx 63/63.
- [x] Ben ruled (14 Dec 2026): draw the 7/30/90 period chips on this page to the mock's values; shared RailChips untouched.
- [x] Period chips drawn locally to the mock and tested; kicker wrap, link-row inset and wrapping change mark matched to the mock after a side-by-side picture check. brief194.test.tsx 66/66.
- [x] §12 STOP list written (.lovable/reviews/brief194-stop.md): whole-suite sweep 14,364 / 1,151, 59 failing cases in 12 existing files, none elsewhere; 52 exact corrections plus removal of cb88's file, proven 318/318 in a scratch copy. Nothing applied.
- [x] Ben approved the §12 list with four changes; applied (bb41a7f3b1). Ben then ruled the two brief192 'copy exists' cases and their two unused wording keys be removed; done.
- [x] Ben ruled: delete the empty 'CB86 inset' group (6b8a35f63b).
- [x] Related 8,335/8,335 (552 files); four separately committed quarters pass. Reconciled 14,301 / 1,150 → 14,339 / 1,150 (+66 new, −28 approved removals, 15 renames; +brief194, −cb88). Report in .lovable/reports/brief194/.
- [ ] Ben: signed-in/device verification.

# Brief 191 — Business Reviews page redesign (phase two); report in .lovable/reports/brief191/
- [x] Three rulings: the brief's single-waiting line; mock's short East/West names; mock's 5px dot float.
- [x] Redesign and amendment complete: every review counts, no Team badge/lines/exclusions; verified-manager reply gate and shared sheets. New brief191.test.tsx 61/61 (66 before five explicitly removed amendment cases).
- [x] Ben approved all 22 listed corrections; applied exactly in 98c77f320c. Four existing cases removed, one delegate case added, five expanded test names renamed; full assertion disclosure in approved-edits.md/test-edits.diff.
- [x] Focused 269/269 (13 files); related 8,245/8,245 (552 files); four sequential separately committed quarters all pass. Reconciled 14,189 / 1,147 → 14,247 / 1,148 (+61 −4 +1). Report and replacement mock saved; final typecheck exits 0.
- [ ] Ben: signed-in/device verification and actual reply writes/readback; no rendered mock comparison available here.

# Brief 190 — Business Reviews page fixes, phase one (part 2); brief saved in .lovable/reports/brief190/
- [x] Brief 189 finished first; §1 edited_at parsing/header, §2 Last 30 days, §3 en-dash score bands and 40px label column built. New brief190.test.tsx 6/6.
- [x] Ben approved all four exact corrections on 14 Dec 2026; three null timestamp fixtures and one edited-header check applied. All names and existing counts preserved; earlier pre-approval fixture repair remains disclosed.
- [x] Approved corrections verified: focused 112/112, related 176/176, all four sequential quarters separately committed; 14,183 / 1,146 → 14,189 / 1,147 solely brief190 +6/+1. Full name reconciliation and report saved. Preview tagger syntax repair passes build, typecheck and 43/43 tests.
- [ ] Ben: signed-in/device verification of real replies and server edit timestamps; unavailable here because the user-managed backend cannot mint a preview session.

# Brief 189 — Business Reviews page fixes, phase one (part 1); brief saved in .lovable/reports/brief189/
- [x] §1 filter and sort chip groups, §2 collapsed text, §3 middle dot, §4 who replied built in BusinessReviewsPage.tsx; brief189.test.tsx 37/37 (33 fail without the change). No existing test edited; focused 205/205 across 11 files.
- [x] Related 108/108 across 5 files.
- [x] s1–s4 passed (3,404 / 3,443 / 3,644 / 3,692), each JSON committed alone; 14,146 / 1,145 → 14,183 / 1,146 solely brief189 +37/+1. By-name reconciliation and report saved. No existing test edited; no signed-in or phone check.

# Brief 188 — Team page redesign (phase two); brief and mock saved in .lovable/reports/brief188/
- [x] Build §1–§7 and §9 (overview, Needs you, People, Invites waiting, roles row + sheet, day-grouped activity, sheets); §8 invite page is a reading only.
- [x] Ben ruled: the mock's order (People → Invites waiting → On your profile only); a team of one never shows Who's doing the work (brief).
- [x] Write brief188.test.tsx (60/60); focused 376/398; related 8,148/8,170 across 549 files confirms the same 22 failures, no additional failures. STOP list and verbatim runner errors saved; no existing test edited.
- [x] Ben approved all 22 corrections (14 Dec 2026); applied exactly as listed, diff in .lovable/reports/brief188/test-edits.diff, commit fdfd7d5bc5; seven Team files 196/196, typecheck 0.
- [x] Related run after the corrections: 8,167/8,167 across 549 files.
- [x] s1–s4 passed (3,369 / 3,448 / 3,641 / 3,688), each JSON committed alone; 14,089 / 1,144 → 14,146 / 1,145: brief188 +60, brief187 −1, cb74 −1, cb77 −1. Report, approved edit list and by-name reconciliation in .lovable/reports/brief188/.
- [ ] Ben: rule on the three Invite to team readings (§8) in the report; check the Team page signed in on a phone. No signed-in or device verification performed here.

# Brief 187 — Team page fixes, phase one (part 2): honest activity lines
- [x] Ben ruled "Yes, update both": the kicker case and the compact never-posted case in brief186.test.tsx updated; diff in .lovable/reports/brief187/test-edits.diff.
- [x] §1 stale flag, §2 Review access on stale never-posted lines (link width counts towards the fit), §3 kicker "Team activity" / "Last 90 days"; brief187.test.tsx 20/20, 12 fail without the change; focused 191/191 (11 files); typecheck exit 0; commit d4caf7ca0a.
- [x] Related run: 8,110/8,110 across 548 files (scope in /tmp/b187-files.txt).
- [x] s1–s4 passed (3,310 / 3,442 / 3,638 / 3,699), each JSON committed alone; 14,069 / 1,143 → 14,089 / 1,144, solely brief187.test.tsx +20/+1. Report and by-name reconciliation in .lovable/reports/brief187/; brief186 remains 25 cases with one authorised rename and two edited cases.
- [ ] Ben checks signed-in Team lines, Review access and the activity window on a phone; no signed-in preview or device verification performed here.

# Brief 186 — Team page fixes, phase one (part 1)
- [x] §1 Team activity page on the team feed (shared TeamActivityLine, old log hook deleted); §2 "Your followers"; §3 invite row from its key; §4 self lines; §5 quiet items red.
- [x] Two authorised cb79 edits in test-edits.diff; brief186.test.tsx 25/25, 21 fail without the change; focused 170/170; typecheck exit 0.
- [x] Related run: 8,103/8,103 across 548 files.
- [x] s1–s4 passed (3,310 / 3,429 / 3,638 / 3,692), each JSON committed alone; 14,044 / 1,142 → 14,069 / 1,143, solely brief186.test.tsx +25/+1. Report and by-name reconciliation in .lovable/reports/brief186/. Runs used the isolated copy of commit 19845b207a, so Brief 187 did not enter these totals.
- [x] Ben (Brief 187 text): get_business_team_feed returns the last 90 days, up to 200 events. Record in the report as stated by Ben, not read.

# Brief 180 — Comment notifications open the comment itself (reviews and rounds)
- [x] §1 links (client and push router), §2 review card opens with its comments, §3 round sheet scrolls to the comment; no existing test edited; brief180.test.tsx 24/24.
- [x] Related 2,759/2,759; s1–s4 pass, each committed alone; 13,937 / 1,136 → 13,961 / 1,137, solely brief180 +24/+1; report in .lovable/reports/brief180/.
- [x] process-push-queue deployed (the only function importing notifRoute).
- [ ] Ben: signed-in device check of a round and a review comment notification, in-app and push.

# Brief 177 — Review confirmation buttons match the post confirmation
- [x] Footer uses pw-outcome-buttons; three authorised test edits in test-edits.diff; brief177.test.tsx 15/15.
- [x] Related 3,403/3,403; s1–s4 pass, each committed alone; 13,898 / 1,133 → 13,913 / 1,134, solely brief177 +15/+1; report in .lovable/reports/brief177/.

# Brief 176 — Post confirmation shows the wizard's tiles in a carousel
- [x] OutcomeStrip replaces the photo card; six authorised test edits in test-edits.diff; brief176.test.tsx 19/19.
- [x] Related 741/741; s1–s4 pass, each committed alone; 13,879 / 1,132 → 13,898 / 1,133, solely brief176 +19/+1; report in .lovable/reports/brief176/.
- [x] Ben ruled: the red "!" stays at weight 700 and its label keeps §4's wording; both as built.

# Brief 175 — Review wizard tiles match the post wizard; one viewer for both
- [x] §1 MediaTray step1 tiles and Add take wizardTileSize geometry; §2 post wizard tile tap opens MediaPreviewViewer (floor POST_COMPOSER_Z + 2), pencil keeps the editor.
- [x] Three authorised test edits recorded in test-edits.diff; brief175.test.tsx 16/16.
- [x] Related 729/729; s1–s4 pass, each committed alone; 13,863 / 1,131 → 13,879 / 1,132, solely brief175 +16/+1; report in .lovable/reports/brief175/.

# Brief 173 — Profile lockdown phase 2
- [x] Inventory and move every locked user_profiles read onto get_my_profile / get_profile_private / admin_get_user_profiles; guard + tests in brief173.test.tsx.
- [x] Ben's ruling: useClubGolfers reads get_club_golfers(p_club_id, p_limit 40); guard stays strict, one new case.
- [x] Ben approved stand-in updates in the eight files (+ guestStage21 rpcCalls); related 2,829/2,829; s1 and s2 pass.
- [x] Ben ruled (build change in useBusinessAccessRequests only); s3, s4 pass; reconciled 13,793 / 1,129 → 13,851 / 1,130.

# Brief 167 — Edit profile and sign-up set-up redesign (mock167, frames 1–39)
- [x] §1–§11 built under ep7- classes scoped to [data-ep-profile] / data-ep167; Settings and the business editor untouched.
- [x] Authorised edits in the eleven named files only (260/260, count unchanged); new brief167.test.tsx 42/42.
- [x] Related 7,349/7,349 and s1–s4 pass, each JSON committed alone; 13,601 / 1,123 → 13,643 / 1,124, solely brief167 +42/+1.
- [x] Report, test-edits.diff and reconciliation in .lovable/reports/brief167/; screenshots in Files (harness, not signed-in preview).
- [ ] Ben: rule on the four test edits outside the enumerated list and on the pro Handicap row marker; signed-in device check.

# Brief 166 — Edit profile and sign-up: privacy, saving and error fixes
- [x] §1–§6 applied; §4 full-form save removed (no existing test exercised it); types file already carried both new functions, no hand edit.
- [x] New brief166.test.tsx (19 expanded cases) and only the two §8 authorised edits; focused 5 files 160/160.
- [x] Related 808/808 and s1–s4 pass, each JSON committed alone; 13,582 / 1,122 → 13,601 / 1,123, solely brief166 +19/+1.
- [x] Final report in .lovable/reports/brief166/report.md.
- [x] Ben ruled: the typed rpc mock arguments in ep3EditProfileGolf.test.tsx stay.

# Brief 165 and 165b — resume under Ben’s rulings
- [x] Apply only the two NewConversationSheet English fallback labels; brief165.test.tsx unchanged.
- [x] Run Brief 165 focused and related tests, then sequential separately committed shards excluding Brief 165b; reconcile against Brief 164.
- [x] After Brief 165 reconciliation, run Brief 165b sequential separately committed shards and reconcile against Brief 165.
- [x] Do not call message-media-sweep again; first live run belongs to Ben’s nightly 03:17 UTC cron. Keep the existing 401 entry and live secret unchanged.

# Brief 164 — Viewer, feed names, grid tags and media controls
- [x] Apply §1–§6 scoped changes and audit §2d/§6d without changing frozen siblings.
- [x] Add nine brief164 cases and only the three authorised existing-test line changes.
- [x] Ben authorised only the jsdom property-to-attribute assertion correction; nine cases retained and focused/direct files pass 35/35.
- [ ] Run the 109-file related set, then four sequential shards; commit each JSON separately before the next.
- [x] §1 legibility checked at 390×844; author name and meta lines got the text-shadow; 13,561/1,119 → 13,570/1,120 reconciled; report written.

# Brief 163c — App-served opt-out confirmation
- [x] Add exact public page, safe deliberate POST, redirects and separate email links; only §5 existing-test edit.
- [x] Apply Ben’s approved new-test source-slice lookup correction; preserve its assertion and seven cases.
- [x] Ben authorised all nine unsupported exact-option removals; assertions, string names and seven cases preserved.
- [x] Focused 12/12, desktop/320px browser checks and all four separately committed shards pass; reconciled 13,554 / 1,118 → 13,561 / 1,119, solely brief163c +7/+1.
- [x] Deploy both functions and verify fabricated-token 302 redirect and invalid-token 200 JSON refusal; report recorded.
- [ ] Ben publishes the app page to the primary domain and checks real email, successful opt-out and mail-app one-click on device; no publishing by the agent.

# Brief 163b — Opt-out links are inert on plain open
- [x] Add confirmation-only GET, query-token POST, escaped pure HTML, and mail one-click header; no existing tests edited.
- [x] Ben ruled: retain OPTIONS 200 with CORS; all other unsupported methods return the 405 expired page.
- [x] Focused 5/5 and all shards pass, each JSON committed separately before the next; 13,549 / 1,117 → 13,554 / 1,118, solely brief163b +5/+1.
- [x] Deploy invite-optout and send-member-invite; record both successful deployments, safe GET/invalid POST/PUT/OPTIONS checks.
- [x] Ben authorised Brief 163c to replace the unusable function confirmation with an app-served public page.

# Brief 163 — Invite friends by text or email
- [x] Replace the sheet, remove the authorised legacy files and test, preserve the provider.
- [x] Add email/opt-out functions, Activity routes and silent saved-link claiming.
- [x] Apply the exact null-toast and fixture rulings; brief163.test.tsx unchanged, focused 33/33.
- [x] Resolve STOP 2 with Ben’s exact inviteConnected.css fixture removal and count/comment 92 → 91.
- [x] Related 7,953/7,953 and s1–s4 pass; all four JSON files verified in committed Git tree before deployment (d73120171d).
- [x] Ben approved final 13,549 / 1,117: baseline 13,558 minus 42 expanded IF1 cases plus 33 new cases; report corrected, no test changes.
- [x] Deploy send-member-invite, invite-optout and process-push-queue; record all three successful deployments and source hashes in report.md.
- [ ] Ben checks signed-in sheet, real email/text delivery, opt-out, reminders, claims and push on device; this environment cannot mint a signed-in session.
# Brief 161 — Request a course and live-course notifications
- [ ] Rebuild the signed-off request sheet and its sent, duplicate, failure, keyboard and locked-sending states; preserve guest/draft/home-club behavior.
- [ ] Record plain-request followers in request-course; pass resolved course ids through both admin plain-request paths.
- [ ] Add the green system Activity row and matching Activity/push course routes; deploy affected functions after tests pass.
- [ ] STOP at shard 3: fixOverflowSource.test.ts:66 rejects two new inline grid styles without columns (Close button and outcome circle); 25/25 focused and 1,177/1,177 related passed, s1 3,243 and s2 3,333 passed, s3 3,393/3,394. Await ruling; no retry, test edit, s4 or deployment.

# Brief 160 — Seven fixes
- [x] Apply §1–§6 scoped fixes; add 29 new cases and exact §8 edits.
- [x] Ben ruled: §2a uses the existing real-scroll-owner helper; align on focus and viewport resize, never window.scrollBy.
- [x] Clear preview type errors by adding the four missing fields to composerHoleTags:33 and reviewWizard130:191 only; assertions/names/counts unchanged, build OK.
- [x] Resolve STOP 2 with Ben’s one-line Done-helper ruling only; reviewPlayedWith retains 23 cases and every assertion. Related passes 7,367/7,367 across 535 files.
- [x] All four sequential foreground shards pass; each JSON committed before the next. Verified 13,519 / 1,115 against 13,490 / 1,114; sole delta brief160.test.tsx +29/+1, no existing file count changes.
- [x] Record stop evidence, every changed file and old/new §8 edits in .lovable/reports/brief160/.

# Brief 154 — Clubhouse chrome
- [x] Start from committed Brief 153 verification: 13,342 / 1,108; apply the seven signed-off chrome changes while preserving folds, routes and clearance.
- [x] Add 31 Brief 154 cases and disclose navSq1/roundsGateNav edits; new tests 31/31 passed.
- [x] Finish sequential committed shards: authorised fade assertion correction applied, related 1,252/1,252 and s1–s4 passing 13,373 / 1,109; each result checked and committed before the next.
- [x] Write final report and every-file reconciliation against 13,342 / 1,108 (+31/+1 solely clubhouseChrome154); signed-in mock sections 1–3 unavailable; no publishing.

# Brief 153 — Glances, account, profile connect and visit ordering
- [x] Apply the signed-off changes while preserving routes, glass, reads and follow actions.
- [x] Apply the full-history observation gate and add three ruling regressions; focused run 22/22, original assertions unchanged.
- [x] Apply the single authorised hairline-assertion correction; related 7,199/7,199 and all four sequential committed foreground shards pass 13,342 / 1,108.
- [x] Finish report with verified 13,342 / 1,108 (+22/+1), every-file reconciliation and exact assertion disclosure; signed-in screenshots remain unavailable.

# Nine-hole audit follow-up and approved non-venue queue filter
- [x] Finish questions 1–3 and the reviewed-or-0.70 surface analysis from Ben's supplied functions and views, including the stats-batch wrapper; no definition source committed.
- [ ] Identify and report the unsafe mapping write before changing it; current admin linking already records method, confidence, reviewer and review time.
- [x] Trace D: filter `not_a_venue` from the course-matching queue and its workbench count; report the independent Inbox behavior without changing it.
- [x] Add two focused tests; related 5/5 and typecheck passed; four sequential shards committed before each next run passed 13,263 / 1,101, solely the new filter tests +2/+1 over Brief 148.

# Brief 133 — A push never repeats its own text
- [x] Deduplicate outgoing overflow bodies and add the six approved short titles; queue and Activity rows untouched.
- [x] Run new 12/12 and affected 46/46 tests; four sequential shards committed before each next run pass 13,043 / 1,082, sole delta pushCopy133 +12 / +1.
- [x] Deploy process-push-queue successfully and write the report with record commits and full file-count reconciliation.
- [ ] Ben checks review-like delivery on device after deployment.

# Brief 132 — Expanded course map never opens blank
- [x] Reproduce the blank sheet: desktop Chromium retains a 300px canvas inside a 379px container and two live maps; no style, token or WebGL error observed there.
- [x] Create only after a non-zero ResizeObserver measurement, resize thereafter, pause the course preview, and provide loading/static fallbacks with one status event per open.
- [x] Add eight mapExpanded132 tests, including the later-container case; new file 8/8, ten affected files 131/131, four shards 13,031/1,081 all pass with only the new-file delta.
- [x] Apply inline absolute/inset positioning; real preview now draws the map with stage, container and canvas all measured 390×379, loading photo/spinner and both directions rows retained. MapPreview and LocationMapCard audit found no other matching container.
- [x] Ruling ac148f1743: guard asserts position absolute and inset '0' or '0px'; new file 8/8, affected 131/131, shards 13,031/1,081 pass.
- [x] Final report written.
- [ ] Ben checks a physical device after publishing.

# Brief 115 — Golf club profile

## Brief 128 — Signed-off post wizard
- [x] Implement entry sheet, composer hero/islands, shot/caption/course/round/Tagged/Sharing/video/loading presentation, preserving existing writes and the review PlayedWithSection.
- [x] Implement sheets and outcome states plus batched draft-media read; remove unreferenced ActorSheet file and VisibilitySheet export.
- [x] Apply Ben's confirmed visibility ruling in one outcome constant: Everyone shows Notified with tagged/mentioned facts; Followers and Only you show Tagged names only, including scheduled posts; server changes were made by Ben, no SQL or trigger changes here.
- [x] Add postWizard128 (60 cases); affected run stopped at 8,476/8,509, 33 failures across 610 files; new file 59/60, existing tests untouched.
- [x] Verify Ben's confirmed notification outcome ruling: 11/11 selected cases pass, 55 skipped; postWizard128 60→66 with six named additions and two disclosed rule-encoding updates; prior failure proposals remain untouched.
- [x] Apply Ben's scoped 13:17 ruling: sentence-case button strings with CSS caps first, canonical BottomSheet TITLE restoration, only approved test corrections and named dependent fixtures; rejected uppercase test changes must remain untouched; then rerun all affected files: 8,515/8,515 pass across 610 files; only the already-disclosed six notification cases change the original gate inventory.
- [x] Four sequential foreground shards pass 3,148 + 3,170 + 3,285 + 3,400; every JSON checked and committed before the next. Full inventory reconciles 12,937/1,077 → 13,003/1,078, solely postWizard128 +66/+1, no missing/duplicate/unexpected files or existing count deltas.
- [x] Write final report, all approved test-change disclosures, historical stop evidence and full affected/suite filename-count reconciliation.
- [ ] Ben's 390/320 checks: signed-in access refused for user-managed Supabase; hero/islands with keyboard, shared round marks and edit-saved photos remain unverified.

## Brief 129 — Comment mention destinations
- [x] Resolve server-carried review and Top 10 comment mentions before legacy post fallback; preserve round routing and all inbox presentation.
- [x] Add commentMentionLinks129 (11 tests); no existing test edits.
- [x] All affected files passed: 3,512/3,512 across 184 files; no existing test edits or failures.
- [x] Four sequential foreground shards, each JSON confirmed and committed before the next; every filename/count reconciles against Brief 127's 12,926 / 1,076 to 12,937 / 1,077 (+11/+1 solely commentMentionLinks129).
- [x] Finish report with all record commits and full inventory reconciliation.
- [ ] Ben checks actual notification delivery and destination on device after publishing; signed-in verification is unavailable because user-managed Supabase refuses session minting.

## Brief 124 — Coaching levels from one measured golfer
- [x] Update only approved copy and foot display rule; preserve server figures, contract, normaliser, geometry and visibility.
- [x] Apply authorised changes in coachLevels123 only: remove held-back case, update wording/foot case and add one-level absence case (70 → 70).
- [x] All 86 affected files pass 1,985/1,985; no unexpected failures.
- [x] Four sequential foreground shards committed individually; every filename/count reconciles to 12,872/12,872 across 1,073/1,073, no missing/duplicate/unexpected files or count deltas.
- [x] Finish report with all record commits and named/quoted test-change disclosures (70→70; one removed, one added).
- [ ] Ben checks Thomas’s −3.8 / −10.4 and Alfie’s unplayed line on device after publishing; live device verification is outside this environment.

## Brief 123 — Coaching results by starting handicap
- [x] Build the server-owned levels card on all four results surfaces, privacy/under-three states, viewer marks, visibility switch, remembered loading shell and six-point results sheet.
- [x] Add `coachLevels123` (70 tests); apply only Ben's approved cb116 five-to-six assertion and comment-delimiter correction. All 86 affected files pass 1,985/1,985.
- [x] Run and commit four sequential foreground JSON shards; every filename/count reconciles to 12,872/12,872 across 1,073/1,073, with only coachLevels123 +70/+1 over Brief 119.
- [ ] Requested signed-in 390px/320px coach/team/visitor captures and switch/readback checks remain unverified; signed-in preview access is unavailable and Ben checks on device.

## Brief 119 — Top 100 tab
- [x] Implement picker, shared heads/chart counts, uncapped near rail, board-owned hundred block, list controls/cards and shells; both leaderboard rulings resolved.
- [x] Ben ruled: below-five placed viewers omit behind; 5+ non-leaders show it. Card-only 34px avatars use canonical hairline inside unchanged overlap/separation wrappers; sheet frozen.
- [x] New top100Tab119 51/51 passed; all 105 affected files ran once, 1,467/1,486 passed with 19 failures; combined stop report saved. No existing test edits, corrections or reruns.
- [x] Ben approved all 19 test-only corrections; all applied with no app changes.
- [x] Ben approved correction #13's actual .cp86-title selector only; headline and no-sub-line assertions unchanged. All 19 corrections applied, no app changes.
- [x] Approved affected rerun passed 1,486/1,486 across 105 files; exact file counts reconciled and evidence committed.
- [x] Ben approved the retired-eyebrow correction only: remove its fixture, 95→94, and assert the shared divider/copy/45%-opacity rule in the same case; every remaining site unchanged, no app edits.
- [x] All 106 affected files passed 1,487/1,487; fresh shard 1 passed 2,592/2,592 across 268 files with saved evidence.
- [x] Recovered shards 2a/2b/3/4 in twelve sequential foreground pieces; each record verified against its commit. Shard 1 plus recovery records reconcile every filename/count against all.txt: 12,802/12,802 across 1,072/1,072; no missing, duplicate or unexpected files.
- [x] Final report replaces stale stop statuses with verified 12,802 / 1,072 and all thirteen record commit hashes; sole baseline delta is top100Tab119 +51 tests/+1 file.
- [ ] Brief 119 device/readback checks: 390px/320px captures, live near/sub-score counts and board-versus-progress figures remain unverified; signed-in access blocked by user-managed Supabase session refusal. Reporting-only finish does not attempt these checks.

## Brief 122 — Coaching every state
- [x] Ben added former_list.official_index (current official index, nullable); use it for former rows/cards, with No official handicap yet when null.
- [x] Ben confirmed historical start_index/end_index; preview uses those spell endpoints and is omitted if either is null, preserving the sentence.
- [x] Implement picker/finder/past-coach contracts, shared reads and invalidation; no SQL or migrations.
- [x] Build add-back, former-only, naming, past/manage/waiting/stop and business visitor states; initial stop report names remaining verification/regressions.
- [x] Implement known-code errors, explanation sheets, final two switch colours and routeChrome teardown guard.
- [x] Add coachingStates122 (158/159), run all 94 affected files once (1,881/1,956); STOP with all 75 failures, no existing test edits or reruns.
- [x] Apply approved mocks/expectations, restore non-overlap naming toasts, and add one unconnected case; no unrelated changes.
- [x] Approved quoted Withdraw selector only; concrete p_link_id:i assertion unchanged, case and coachingStates122 159/159 passed.
- [x] Apply the four exactly approved test-only corrections after the second stop; all 94 affected files pass 1,957/1,957, with no app edits.
- [x] Four sequential JSON shards pass 2,591 + 3,636 + 3,081 + 3,443; every filename reconciles to 12,751/12,751 across 1,071/1,071, evidence committed per shard and final report/audit completed.
- [ ] Signed-in Brief 122 coaching write/readback and requested 390px/320px states: blocked here by user-managed Supabase refusing session mint; Ben checks on device.

## Brief 121 — Coaching dates and peer sharing
- [x] Ben ruled the three conflicts: Activity follows mock (no preview); waiting manage sheet uses both new switches; step 3 uses the brief's neutral wording.
- [x] Implement live date proposal/end/confirmation contracts and shared coach/golfer screens without SQL or migrations.
- [x] Implement server-owned opt-in peers and naming/manage switches, preserving owner and unrelated visitor surfaces.
- [x] Add coachDatesPeers121 (53/53); affected gate 2,516/2,541; stopped once with 23 expected failures in .lovable/reviews/brief121-stop.md.
- [x] Apply exactly Ben's 23 approved test-only corrections; affected rerun passed 292/292 across five files, no app or other test edits.
- [x] Four sequential JSON shards reconciled every file: 12,591/12,591 across 1,070/1,070; baseline 12,538/1,069, sole delta coachDatesPeers121 +53/+1; evidence and final report saved.
- [ ] Ben device checks at 390px/320px: coach/golfer dates, waiting cards, Activity, peers, management and naming; blocked here because user-managed Supabase cannot mint a signed-in session.

## Brief 120 — Shared switches and coach copy
- [x] Use Ben's approved Brief 118 baseline: 12,492 tests / 1,068 files; Brief 119 follows with Brief 120's final total.
- [x] Unify shared-switch variants and remove caller colour overrides only; preserve hand-built switches and report their on colours.
- [x] Update the five English coach strings, pro/business subline selection and partially measured coaching headlines.
- [x] Add switchesCoachCopy120 (46 cases); run all 153 affected files: 2,540/2,551 passed; stop once with all eleven failures and no existing test edits.
- [x] Apply exactly Ben's eleven authorized test-only corrections; root/thumb background prohibitions retained, no app or other test changes.
- [x] Original shard 2 error saved; three isolated checks and fresh shard 2 rerun passed cleanly, without code edits.
- [x] Full suite reconciled by every file: 12,538/12,538 across 1,069/1,069; shard 4 split into disjoint sequential 4a/4b after repeat waiting limit, all accepted evidence clean and committed.
- [x] Final report includes verified after-total and screenshot access limitation; fresh session request refused by user-managed Supabase.
- [ ] Ben device checks: 390px/320px coach on/off, date on/off, notifications and Thomas owner/visitor; blocked here by unavailable signed-in access.

## Brief 118 — Courses tab
- [x] Apply exactly the 21 approved corrections; #13 retains adjacent ranked 10px and separate 0px/22px/12px boundary assertions; only #14/#20/#21 rename cases.
- [x] Apply the two subsequently approved test-only corrections (class/source z-index and direct sibling adjacency); all other assertions and counts unchanged.
- [x] Fresh shard 2 passed 3,067/3,067 in one call; discarded prior partial output, no split needed; committed `50d2d363c3`.
- [x] Approved one-line search-button grid correction; fixOverflowSource/fullBoard117 passed 50/50 and fresh shard 3 passed 3,163/3,163; evidence committed `daac3ca3bb`.
- [x] Shard 4 passed 3,207/3,207 in one call; evidence committed `a98f408e6d`. All four shards reconcile every file: 12,492/12,492 tests across 1,068/1,068 files.
- [x] Attempt both briefs' screenshots at 390px/320px; capture actual public Courses sections, divider, Lowest list, Top 100 and Australian Open finished-board search/restoration; finalize both reports with the verified total and limits.
- [x] Write Brief 117 report with source-audited Nedbank THRU cause, other changed board states and saved counts; final joint verification remains pending.
- [x] Rebuild the hero and shared Courses/Top 100 switcher from canonical course-page pieces.
- [x] Move every Courses-tab section to Head86 and the signed-off spacing, leads, tiles and loading shells.
- [x] Remove gold except viewer-owned records; rank Best rated only at the shared two-rating floor, with chunked enrichment and in-memory reveals.
- [x] Add pure rules and `coursesTab118.test.tsx` (38/38); run every affected file and stop once with all unexpected failures.
- [x] Approved corrections resolved both failures: all 73 affected files passed 841/841; all four gap checks and flush-list case passed.
- [x] Run four sequential full-suite shards jointly verifying Briefs 117/118: 12,492 / 1,068, with evidence commits and every-file reconciliation.
- [x] Attempt 390px/320px screenshots and Top 100 gap measurement; final report names completed public captures, actual 270 rated rows and source-derived 8px/8px gap with browser-confirmed 8px reserve. No SQL, migrations, feed_config changes, deployment or publishing.
- [ ] Remaining device verification: settled hero/hardest-hole/Recently played and signed-in viewer amber; browser hero stays loading and user-managed Supabase refuses a signed-in session. Actual before/after Top 100 content gap remains unverified; overlapping-container measurement discarded.

## Brief 117 — Full board sheet
- [x] Rebuild only the full-board head, opt-in search, field average and EVERYONE heading from existing sheet data.
- [x] Apply the shared THRU visibility correction; identify the Nedbank root cause and every other affected board.
- [x] Add pure fullBoard117 rules and comprehensive tests without changing existing tests.
- [x] Run every affected file and complete four sequential full-suite shards; reconcile against Brief 116's 12,413 / 1,066 with only fullBoard117 +41/+1 and coursesTab118 +38/+1.
- [x] Attempt 390px/320px finished/live sheet verification; Australian Open finished sheet has no THRU, field row and verified search/no-match/close restoration. Final report carries verified joint totals. No SQL, migrations, feed_config changes, deployment or publishing.
- [ ] Nedbank-specific/live-device captures: actual DP World selection was Australian Open; no live event selected. Those named states are not claimed verified.

## Brief 116 — Profile-only people
- [x] Build RPC-only feature reads/writes, invite option and title validation without membership changes.
- [x] Add admin list, activity acceptance and Settings listings; replace public people reads only.
- [x] Apply the approved Brief 116 stop corrections and rerun all 51 affected files: 1,211/1,211 passed; profileOnly116 retained 38/38 and the preview's last recorded build is OK.
- [x] Record signed-in verification refusal: external Supabase cannot mint a preview session; 390px/320px screens unverified, Ben checks on device.
- [x] Run four sequential JSON shards and commit evidence per shard: 12,413/12,413 passed across 1,066 files; shard 4 evidence commit `5b6cd096f9`.
- [x] Reconcile every file against 12,375/1,065: solely profileOnly116 +38/+1; all 1,065 existing file counts unchanged, none removed or duplicated.
- [x] Finish `.lovable/reports/brief116/report.md` with approved before/after, all shard evidence and the sole `process-push-queue` redeployment requirement. No SQL, migrations, deployment or publishing.

- [x] Build club-only hero, glass, actions and tiles while preserving the non-club Brief 110 path.
- [x] Add pure club formatting rules and rebuild You, How it plays, What golfers say, Their followers, The team, Visiting and Posts in the signed-off order.
- [x] Add `src/test/club115.test.tsx` coverage for every required rule and state.
- [x] Apply Ben's three exact new-test-only corrections, keeping 39 tests.
- [x] Apply the 29 approved corrections without changing test counts.
- [x] Apply the narrowed correction 22: separate member profile control; native review button owns chip/text/meta, without nested buttons or changing club115's profile assertion.
- [x] Apply the two further approved test-only corrections without count changes and key club team rows by member identity, falling back to row id.
- [x] Rerun all 21 club files: 389/389 passed, no count change.
- [x] Apply the five approved club-specific/source-placement test updates; retain counts and unrelated non-club assertions.
- [x] Rerun businessProfile110 and cb112–cb119: 338/338 passed, 9/9 files.
- [x] Run four sequential JSON shards, committing evidence and file-by-file reconciliation after each: 12,375/12,375 passed across 1,065 files.
- [ ] Signed-in named-club 390px/320px visual verification remains unverified: no authenticated named-club browser fixture was established in the prior build; not part of this final test/report continuation.
- [x] Reconcile every file against 12,336 tests / 1,064 files: solely club115 +39 tests / +1 file; every existing file count unchanged.
- [x] Finish `.lovable/reports/brief115/report.md` with all approved before/after, historical stop errors and final passing evidence; commit and provide its hash. No SQL, migrations, deployment or publishing.

## WHS Addendum 15 — release on arrival
- [x] Verify current full-suite baseline: 13,154 tests / 1,087 files from Brief 138 committed records.
- [x] Ben resolved queue identity: per-run `(connection_id, run_date, run_hour)` using the London local date/hour; four daily runs remain, old release boundary withdrawn.
- [x] Implement release-on-arrival/quiet-hours rules and unchanged Addendum 10 notification, category, evaluator and pipeline-card requirements under that ruling.
- [x] Run 630/630 affected tests across 35 files and four sequential shards, committing each record before the next; reconcile 13,154/1,087 → 13,170/1,089 (+16/+2) and deploy seven changed/requested functions; no publishing.
- [ ] Ben hand-runs the pipeline and due-sweep definitions, schedules the five-minute due sweep, performs cutover job changes and checks live delivery/admin readback; see addendum-15-report.md.

## Brief 142 — Plain feed review scores
- [x] Replace only the media-first review tile with the signed-off shared feed row and responsive gaps.
- [x] Apply only authorised existing-test edits and add feedScoreRow142 coverage.
- [x] Run affected tests (1,730/1,730), then four foreground shards, committing each JSON before the next (13,214/1,094).
- [x] Reconcile against 13,206 / 1,093: only feedScoreRow142 +8/+1; report quotes every authorised edit.
- [ ] Ben checks the real member feed on device; signed-in preview session unavailable for this user-managed Supabase project.

- Mapping fixes: batch 2 with Ben (2.4b Stoke Constable/Addington Colt after 2.6 and ruling); legends recompute for Etchinghill, Farleigh Purple, Burhill New, West Malling via item 7
- Admin Course Matching: shared-course view (raised priority — show every mapping on a course with EG names; approve groups as one unit)

- Brief 167b: done — Profile type in one card, no chevron on pro Handicap row, ink Start here label; 13,646 / 1,124, report in .lovable/reports/brief167b/.

## Brief 168 — Settings fixes (no design changes)
- [x] §1–§7 source changes. Ben's rulings: badges stay retired (no badge_earned, sub "Levels, streaks, crowns and rate-a-course prompts", removeBadges1 untouched); st1SettingsAccountHelp Verification case updated to /legal/business-verification.
- [x] brief168.test.tsx (38), four shards committed one by one; 13,646 / 1,124 → 13,684 / 1,125, sole delta brief168.test.tsx. Report in .lovable/reports/brief168/.
- [ ] Ben checks support requests, the version line and privacy saves on a real device against the live backend.

## Brief 170 — Six fixes from Ben's walk-through
- [x] §1–§6 source changes; brief170.test.tsx (28 cases); the three §7 test edits applied.
- [x] Ben authorised the exact EP5.2 case rename and three replacement assertions; describe and file read unchanged, count unchanged. Recorded in test-edits.diff.
- [x] After the ruling: s1–s4 green, each JSON committed before the next; 13,717 / 1,126 → 13,745 / 1,127, sole count delta brief170 +28/+1; report, exact test edits and every-file/case reconciliation recorded.
- [ ] Ben checks signed-in screens and a real iOS keyboard; preview sign-in unavailable for the user-managed backend. Pro-owner ?tab=rounds fallback discrepancy reported, unchanged as instructed.

## Brief 171 — Six signed-off designs
- [x] Started after Brief 170 was green and reported; six scoped designs applied and only the five §7 lines edited in the existing brief23PostStrip test.
- [ ] STOP: new brief171 file 33/37, four failures (tag fixture, drag-boundary fixture, two mounted-composer cases with incomplete actor mock) and originally nine unsupported exact options plus an invalid/incomplete upload snapshot type. Required preview typing fix removed only those options and supplied the typed snapshot, keeping all assertions and 37 cases; failed assertions/mocks remain untouched. Evidence and exact proposed new-test-only corrections in .lovable/reports/brief171/report.md; no rerun or correction after failure. Await Ben’s ruling.
- [ ] After ruling: new/related checks, four sequential separately committed shards and reconciliation against Brief 170 (13,745 / 1,127); visual checks and final report.

- Brief 171: complete at 13,782 / 1,128 (reconciled against brief170). Open: no browser frames captured for the six designs.
- Brief 172: complete at 13,793 / 1,129 (reconciled against brief171).

- Brief 173: complete at 13,851 / 1,130 (reconciled against brief172). Open: Ben checks signed-in screens against the live backend once the columns are locked; six other reads that fail whole on a get_profile_private error are listed in the report, unchanged.
- Brief 174: complete at 13,863 / 1,131 (reconciled against brief173). Ben ruled the circle rounds handicap stays on its own reads.

## Brief 178 — Invite friends: country code
- [x] Country button, picker, rules, styles, English copy and brief178.test.tsx built.
- [x] Ben ruled: §4 align-self:stretch and §5 label with the country name stay as built; new copy goes in the English common.json only; search matches the start of a word (mock), not "name contains".
- [x] Related 6,150/6,150; s1–s4 green, each committed before the next; 13,913 / 1,134 → 13,925 / 1,135, sole delta brief178.test.tsx +12/+1. Open: nothing checked signed in or on a phone.

## Brief 179 — Own handicap: comma as the decimal point
- [x] Built; brief179.test.tsx 12/12, related 4,550/4,550; s1–s4 green, each committed before the next; 13,925 / 1,135 → 13,937 / 1,136, sole delta brief179.test.tsx +12/+1. Open: not checked on a European-region iPhone.

## Brief 181 — Reviews tab: comment on any review; comment notifications open the comments there
- [x] §1–§3 built (context, one batched count read, one comments sheet, comment button on every card, review+comment link lands by the highlight path); the two §6 test edits applied; brief181.test.tsx 11/11 (9 fail without the change).
- [x] Ben ruled: the 18px gap applies only after a like; the own card's comment button is flush left (§2's CSS rule kept, own card overrides it inline). brief181.test.tsx gains one case (12).
- [x] Related 179/179; s1–s4 green, each committed before the next; 13,961 / 1,137 → 13,973 / 1,138, sole count delta brief181.test.tsx +12/+1, one authorised rename each in reviews91 and brief180. Open: nothing checked signed in or on a phone.

## Brief 182 — Own handicap: a "Plus handicap" switch
- [x] §1–§3 built; the one §5 edit applied in brief179.test.tsx; brief182.test.tsx 11/11.
- [x] Related 459/459; s1–s4 green, each committed before the next; 13,973 / 1,138 → 13,984 / 1,139, sole count delta brief182.test.tsx +11/+1, one authorised rename in brief179. Open: not checked signed in or on an iPhone.

## Brief 183 — Your businesses page fixes (phase one)
- [x] §1 clbhouz account never offered for deletion (header menu, command card, edit settings, useDeleteBusiness backstop); §2 tick self-center; §3 Golf Club location fields; brief183.test.tsx 14/14 (8 fail without the change). No existing test edited.
- [x] Related 746/746; s1–s4 green, each committed before the next; 13,984 / 1,139 → 13,998 / 1,140, sole delta brief183.test.tsx +14/+1. Open: nothing checked signed in or on a phone; existing wrong rows are Ben's server repair.

## Brief 184 — Your businesses page redesign (phase two)
- [x] §1 header (no status rows, "Post as business", two-bar skeleton); §2 Do next verification and claim rows; §3 Reviews panel and reviews page `?reply=`; §4 Your posts panel; §5 Manage card; §6 page loading; §7 English copy (en-XA: this brief's keys only). The three §9 test edits applied; brief184.test.tsx 51/51 (26 fail with the changed files restored).
- [x] Ben ruled: `shortBusinessName` stays for the team and invite screens (header no longer uses it).
- [x] Ben ruled: Do next keeps the §2.3 order (team, reviews, then post); the order drawn in mock states 1 and 6 is not followed.
- [x] Related 8,077/8,077; s1–s4 green, each committed before the next; 13,998 / 1,140 → 14,035 / 1,141: brief184.test.tsx +51/+1, cb66BusinessHomeHeader 34 → 20 (authorised). Report in .lovable/reports/brief184/. Open: whether get_business_post_reach caps its list is not confirmable from the repo.
- [ ] Ben checks the page signed in and on a phone against the mock.

## Brief 185 — Your businesses: Posts counts posts published in the period
- [x] Hook field `posts_in_period`, panel figure with in-period fallback, brief185.test.tsx 9/9 (7 fail without the change). Related 234/234; s1–s4 green, each committed before the next; 14,035 / 1,141 → 14,044 / 1,142, sole delta brief185.test.tsx. Report in .lovable/reports/brief185/.
- [x] Brief 185b: Ben authorised the one fixture edit (posts_in_period: 3) in brief184.test.tsx "three figures…"; focused 80/80, related 234/234, s1–s4 green; 14,044 / 1,142 unchanged. Report in .lovable/reports/brief185b/.

## Brief 192 — Insights page fixes, part one; report in .lovable/reports/brief192/
- [x] §1–§6 built (headline variants, posted-day legend, biggest-group title, no single All handicaps row, older-posts fine print, no repeated course figures); English copy + en-XA (this brief's keys only); brief192.test.tsx 30/30 (16 fail without the change).
- [x] The two §7 authorised edits applied after the run reached them (cb84 'most' → 'biggest', cb99 `[data-total="38"]` → `[data-golfers="17"]`); focused Insights 216/216; no other existing test failed.
- [x] Related 8,273/8,273 (551 files); four sequential separately committed quarters pass. Reconciled 14,247 / 1,148 → 14,277 / 1,149 solely +30/+1 brief192; report saved.
- [ ] Ben checks the page signed in and on a phone.

## Brief 193 — Insights page fixes, part two
- [x] Session identity fallback, session-settled per-business visit guard, own-business content and nearby-course link sources, three English/en-XA lines. No SQL/server/hook query changes.
- [x] New brief193 tests 24/24; related checks 8,361/8,361 across 558 files; no existing test edits or failures.
- [x] Four sequential separately committed quarters pass; retained snapshots also committed individually. Every file/case reconciles 14,277 / 1,149 → 14,301 / 1,150, solely brief193 +24/+1; no existing test edits, removals or renames. Final report saved; typecheck exits 0.
- [ ] Ben: signed-in/device and actual event readback checks.

## Briefs 196 and 197 — Your courses fixes
- [x] 196: formatted chip counts, joint split allocation, rank-1 hardest wording; 16 new tests. 197: average tile labels; 6 new tests; two expressly authorised CB92 lines edited.
- [x] Ben approved the exact two-line CB94 correction; applied without other test edits.
- [x] One shared final-state run: related 392/392 (26 files); s1–s4 pass, each committed separately. Every file/case reconciles 14,352 / 1,151 → 14,374 / 1,153, solely +16/+1 Brief 196 and +6/+1 Brief 197. Separate reports saved; typecheck exit 0, preview build OK.
- [ ] Ben: signed-in phone verification for both briefs; no live-backend or fresh picture check performed.

## Brief 198 — Your courses redesign (phase two); report in .lovable/reports/brief198/
- [x] Built to the signed-off mock (`c1da1e789a`): hero + KPIs, What stands out, all cards on the Insights styles, local course chips, loading shapes, notices. 76 new tests pass; type and preview checks pass; nine mock states compared side by side.
- [x] Ben approved the 65 corrections in full; applied `b0ff4b923d` (8 cases removed incl. the cb971 file). Related checks 344/344 across 23 files.
- [x] Rulings: hole fine print, early sentence and proportional bars all confirmed as built (brief's wording).
- [x] Scoring colours ruling: today's SC_* dark tokens unchanged, as built.
- [x] s1–s4 each committed alone; 14,442 / 1,153, 0 failing; reconciled by name; report saved.
- [ ] Ben checks the page signed in and on a phone.


## Brief 200 — Edit business, Profile tab redesign (phase 2); report in .lovable/reports/brief200/
- [x] Build to the signed-off mock (16 states); new brief200.test.tsx.
- [x] Rulings: app's verified tick as it is; logo keeps the 1px hairline ring (not the brief's 2px card ring); loading label blocks radius 4 (mock).
- [x] 14 approved corrections applied (6 renames, no removals).
- [x] Related 388/388; s1–s4 committed alone; 14,530/14,530 across 1,155 files; report written.
- [ ] Signed-in phone check (Ben).

## Brief 201 — Edit business, Settings tab audit fixes (phase 1); report in .lovable/reports/brief201/
- [x] §1–§6 built; brief201.test.tsx (31); no existing test changed.
- [x] Related 289/289; s1–s4 committed alone; 14,561/14,561 across 1,156 files; report written.
- [x] Addendum §7 (four switches, stored dm untouched) and §8 (delete wording); 8 approved test corrections; 14,566/14,566 across 1,156 files.
- [ ] Signed-in phone check (Ben).

## Brief 202 — delete-dialog authorisation fix and Brief 201 clean-up; report in .lovable/reports/brief202/
- [x] Items 1–4 built (owner-only Delete on the rejected-listing card via canDeleteBusiness, new_post comment, one label "Delete business", unused card's delete item removed); brief202.test.tsx (27); no existing test changed.
- [x] Related 1,031/1,031; s1–s4 committed alone; 14,593/14,593 across 1,157 files; report written.
- [ ] Ben runs the item 5 count and decides; signed-in phone check.

## Brief 203 — rejected-listing card wording by role; report in .lovable/reports/brief203/
- [x] Short sentence for anyone who cannot delete; owner's sentence unchanged; brief203.test.tsx (12); no existing test changed.
- [x] Related 903/903; s1–s4 committed alone; 14,605/14,605 across 1,158 files; report written.
- [ ] Signed-in phone check (Ben).

## Brief 204 — Edit business, Settings tab redesign (phase 2); report in .lovable/reports/brief204/
- [x] Built to the signed-off mock (10 states): verification card detail and pill, 30-day counts, team row with avatars/role mix/invites, Delete group, dark confirm, loading shapes; brief204.test.tsx (43).
- [x] Rulings: live policy matches (counts stay); counts come from notifications (brief); managers' faces are the app's squircles with the 1px hairline ring (not the mock's circles); decline reason shows member wording, never the stored key.
- [x] 12 approved test corrections applied (byte-identical to the review); related 1,031/1,031; s1–s4 committed alone; 14,648/14,648 across 1,159 files (+43, +1 file, 2 renames).
- [ ] Signed-in phone check (Ben).

## England Golf non-member friend data; findings and sweep in .lovable/reports/eg-integration/
- [x] Ben's ruling (supersedes the earlier answers): non-members shown nowhere, retained nowhere; discard on receipt.
- [x] Sweep of friend-keyed stores from the repo (sweep.md), statements C1–C7 for Ben.
- [x] Single discard at the point of receipt (egListFriends), fail closed; egFriendsDiscard.test.ts (8); related 43/43.
- [x] Findings: privacy flag stored and never honoured; gender stored and unread; England Golf photo links hotlinked.
- [x] Screens hide non-members (one isMemberFriend test in every friend reader); nightly job and insight writer members-only; gender and England Golf photo link no longer written or read; egMemberFriendsOnly.test.ts (11); no existing test changed.
- [x] Corrected account of the friends request in findings.md; statements for Ben in .lovable/reports/eg-integration/sql/ (01 read-only incl. C8–C10, 02 delete + undo, 03 guards, 04 clear gender/photo link, 05 finish).
- [x] Four quarters committed alone: 14,675/14,675 across 1,162 files (+19, +2 files, 0 gone).
- [ ] Ben: run 01, then 02, 03, 04, 05 in order.
- [x] England Golf privacy setting: Ben ruled it does not carry across; no longer stored (`sql/04b-privacy-setting.sql` clears what is held).
- [ ] Disconnect and delete: remove other members' friends-list entries about a member who is no longer connected.
- [ ] Connection copy rewrite: waiting on Ben's draft (`connection-copy.md` holds today's wording and behaviour).
- [ ] Empty states that read as an invitation on each friends surface.
- [ ] Disconnecting member leaves other members' lists (after the deletes).
- [ ] Server functions and view members-only, gender/photo-link column drops (after C9).
- [ ] Invite flow: create-whs-invite unchanged, held for Ben's ruling.
- [ ] Not for this batch: public page on what clbhouz holds about non-member friends, why, and how to have it removed.
- [x] Round 3: "Sign in again" opens a real sign-in (connect-whs replaces the saved password for the same golfer); cross-member guarantees pinned (egCrossMemberGuards 9, egSignInAgain 3).
- [x] Round 3 write-ups: legal wording drafts, hardening proposal (four items with estimates), "Partnership agreed" report, `sql/06-vault-read-only.sql`, `sql/README.md` (undo copies hold data until 05).
- [ ] Ben: run `sql/06-vault-read-only.sql`; then the "who can decrypt" sentence can be written.
- [ ] Ben: which of France / United States has a real agreement (card sent); then build the three-way country status.
- [ ] Ben: sequence hardening items 1 to 4; read the logged sign-in lifetime after the next sync.
- [ ] Statement for England Golf: add "clbhouz has asked for its own credentials" only once Ben confirms he has asked.

- [x] Ben ruled neither France nor United States has an agreement: label, grouping and first-listing removed; country, waiting-list and intro lines reworded; outside-flow appearances reported.

# Phase 2 step 2 — legal history and connect consent (16 Dec 2026); report in .lovable/reports/legal-consent/
- [x] Disconnect sheet says every 6 hours; no "at your request" wording in the app; egSyncWordingTruth.test.ts (3).
- [x] Statements written for Ben, none run: 01 look-first, 02 version history (+undo), 03 consent table, 04 existing members verbal, 05 read-only fields and delete rules.
- [x] Item 5 reported: per-endpoint fields and the three-column delete comparison.
- [x] Consent screen built with placeholder copy, before sign-in; server checks and records; whsConnectConsent (16) and whsConnectConsentFlow (5).
- [x] Consent-screen check corrections approved and applied.
- [ ] Ben: send the consent screen wording (consentCopy.ts holds placeholders; the server refuses to record placeholder wording).
- [ ] Ben: run 01, then 02, 03, 04; publish; then set WHS_CONSENT_REQUIRED=1 to make consent compulsory.

# Six things (16 Dec 2026)
- [x] Approved consent-screen check corrections applied byte-for-byte (74647463e0); four-quarter rerun in progress, results in .lovable/reports/consent-screen-green/.
- [x] Reported every surface carrying the two untrue connect statements; copy is the user's, nothing rewritten.
- [x] Version history statement confirmed to cover all ten legal documents; no created date or version column stated in the report.
- [x] Failed password delete (ruled 16 Dec), built with placeholder member wording, vaultDeletionRetry.test.ts: disconnect at once, retry in the background until gone, tell the member in the app when it is gone, alert an admin when the first retry cycle fails; placeholder member wording.
- [ ] Ben: run .lovable/reports/vault-delete/sql/01-pending-password-deletions.sql; until then a failed delete is logged but not recorded or retried.
- [ ] Ben: wording for the 'not yet removed' message and the 'it is gone' notice (placeholders today).
- [ ] Consent screen frozen as scaffolding until the signed-off mock; WHS_CONSENT_REQUIRED stays off.
- [ ] Held for Ben: disconnected member still in others' friends lists; "delete my handicap data" leftovers.

# Lost round courses (18 Dec 2026); report in .lovable/reports/unmatched-queue/report.md
- [x] Sync never blanks a stored course; failed course write fails only its rounds; whsNeverBlankCourse.test.ts (8).
- [x] Never-blank sync published 18 Dec about 09:12 UTC to all four sync entry points.
- [x] Course-change follow-up built with the same queue reset; full suite 15,324/1,190/0 (+9 checks, +1 file), four quarter JSONs committed alone; reconciliation in .lovable/reports/course-change-requeue/.
- [x] Course-change follow-up published 18 Dec (Ben: "still needs deploying").
- [x] P1, P2, P3a run and verified by Ben (26 restored, judged and matching); 24 remain, all Path B.
- [ ] Ben: M1 (approved, unrun), then the built-identity route for the 24.
- [ ] Ben: run OM-1 (whs_feed_course_omissions); until then kept courses are recorded in the function log only.
- [ ] Ben: run SRS-1 (map reference fingerprint guard), OWN-1/OWN-2 (tables not owned by postgres), DET-4 (rename the detector job and table comment).
- [x] G1/G2 settled by Ben's results; never-blank live timing accepted; whs-release cadence closed.
- [ ] Ben: P2/P3 gate-aware replacements and DET-5 mirror extension delivered in chat; Sundridge Park East restored, awaiting mapping confirmation before re-judging (expected, awaiting P3 evidence).
- [ ] Ben: D2-A, D2-B, D2-V re-delivered 18 Dec 13:30 (six rounds, single condition; the 13:16 versions are withdrawn); dry run first.
- [ ] Ben: AP-1, AP-2, AP-3 anon policy triage delivered 13:26; results awaited.
- [x] Friend writers/deletion scope and two legacy-invite options reported from code; neither option built.
- [ ] Ben: live non-member count and any database-side handicap-history writer; legacy invite retention choice.
- [x] Explicit relational course-witness audit and deduplicated counting statement delivered in chat.
- [ ] Ben: live column inventory, explicit-witness count and effective anon privileges. JSON payloads/old snapshots and fully erased historical evidence remain unmeasured.
- [x] Effective anon table-privilege reconnaissance statement prepared for Ben; no grants changed.
- [ ] D1 and D3, rating band as a refusal only.
- [ ] Anon policy triage (live exposure), then the other standing items listed in the report.
- [ ] Courses list and Top 100 card show one name for a joint record.

# Whole-day brief (18 Dec 2026, 14:10); report section in .lovable/reports/unmatched-queue/report.md
- [x] select-review-of-week guarded; delete-review-video deleted; reviewFunctionsGate.test.ts (3).
- [ ] Ben: SRW-1 then SRW-2 so the review-of-the-week job presents the internal secret (refused until then).
- [ ] Ben: CRM-1 (replaces the tourniquet), AN-1 (analytics attribution), WL-0 then WL-1 or WL-2, REV-1, BK-1, PP-1.
- [ ] After Ben drops gam_course_legends_pre_purge: remove its line from _shared/whsErasure.ts.
- [ ] Shape 2: SH2-1 results, then read each helper that does not test the caller.
- [ ] Latent, behind shape 2: pings (identity test and is_anonymous), user_presence (nothing in the app uses it), events (when events ship).
- [ ] Then D1, D3, M1.
- [ ] Phase 5 (not started): six unreviewed map rows holding 168 rounds; "Tournament Course" is one row standing in for many courses; where an admin would see them.
- [ ] Standing list: Ben to rule which items come off and which get a dedicated pass (proposal sent in chat).

## Brief 224 — Honours Phase 1, Stage A (20 Dec 2026)
- [x] Old achievement system removed from the app, the evaluator, the dispatcher and the daily editorial; 25 new checks; build OK.
- [x] Four quarters, each committed: 15,694 / 1,202, 15 failing (all pin what the brief changes).
- [x] Brief 224b: approved test diff applied verbatim; optional friend-sheet fields removed; Sunday all-time top100 editorial and seven unused achievement files deleted; crown figures count records while threshold stays two rows.
- [x] Project typecheck passes; six affected files pass 165/165; independent review clean. Tour Hub recap untouched; global/courses/handicap editorial paths preserved.
- [x] All quarters committed separately: 3,777/301 + 3,852/301 + 4,051/301 + 4,008/299 = 15,688/1,202, zero failures and uncaught errors. Delta from 15,694: four authorised additions, ten approved parity deletions, one approved rename; no test files added/deleted.
- [ ] Separate Deno check: 13 pre-existing Supabase-client inference errors remain in daily-editorial-generation; frozen retained blocks not changed to suppress them.

## Ruling 5 accepted with one change (21 Dec 2026, 08:47)
- [x] Nightly server step `whs-connect-sweep` built, deployed and refusing callers without the job secret; next-tap close kept as backstop.
- [x] Cancel step and sweep confirmed and pinned: member from the verified session only; sweep by age only.
- [x] whs-record-consent, connect-whs, whs-connect-cancel deployed 08:55 UTC (retry columns live per Ben).
- [ ] Ben schedules the nightly job (statement pasted in chat) and confirms Philip's two rows close.
- [ ] Signed-in live check of the connect flow and the cancel step.
- [ ] Still open: nine notice-writer bodies then the nineteen-type constraint; System notices email and push; background retries; Echo deletion.

## Two things (Ben, 21 Dec 2026, 09:17)
- [x] Nightly close scheduled by Ben: whs-connect-sweep-nightly, jobid 189, '41 3 * * *', active.
- [x] Five functions that carried the faulty sign-in helper: who writes the row traced from source for each; all five were in the 21:23 redeploy on 20 Dec.
- [ ] Signed-in live check of email-my-rounds, send-member-invite and send-business-invite: waits on Ben exercising them from the app (no signed-in call can be made from here). generate-season-wrap and lookup-user-by-email have no caller in the app.
- [ ] Housekeeping: fireInviteEmail (useBusinessTeam) ignores a failed send-business-invite, so the inviter sees success when no email went. Offered, not built.
- [ ] Housekeeping: cron job onboarding-nudge-sequence carries its x-cron-secret in the command text instead of reading the vault. Ben's list; not urgent.
- [ ] Housekeeping: generate-season-wrap and lookup-user-by-email are deployed with nothing calling them; decide keep or delete.
- [ ] Not started, by instruction: the invite funnel has produced no members (17 WHS invites / 0 redeemed, 50 generic sends / 0 link joins, 1 member invite / 0 joins). Product question for its own look.

## Business invite by email (21 Dec 2026, 09:30)
- Ben reported the Invite to team screen has no email path. Not reproduced: the project and the published build (id mxwemhws) both carry the "Invite by email" row, shown only once the field holds a complete address; cb79InvitePage 13/13 pass. Waiting on Ben: what he typed and saw, and the read-only permission check on business_invites.
- Open either way: nothing is shown while an address is incomplete or mistyped (blank screen, disabled "Choose someone to invite"); needs a ruling before any change (signed-off CB79 screen).
- Whether send-business-invite has ever sent an email is not provable from here: it had no sign-in check from 4 Jul to 19 Aug 17:51 (would have sent), was refused from then until 20 Dec 21:23; function logs visible here reach back minutes only.

## Business invite journey (21 Dec 2026)
- Done: web landing for the invite link, invite found again after sign-up, clearer email sentence, part-typed address line. Suite 16,145 / 1,217 / 0.
- Waiting on Ben: a live run of the journey with a new address; whether link tracking is on at the mail provider.
- Housekeeping (Ben runs): business_invites has two policies each for insert, select and update (bi_* and biz_invites_*), two scoped to public: consolidate to one each. anon holds INSERT on business_invites: revoke from public, anon, authenticated then grant to authenticated only.
- Email design: do not start. Inventory of every email sent to Ben in chat on 21 Dec; markup frozen until his mock is signed off.
- Security scans re-run 21 Dec: 11 database findings, 38 code findings, listed to Ben in chat. Nothing fixed.

## Brief 229 (21 Dec 2026)
- [x] Stored course quotes, voice-note course hint, clean headshot refusals; deployed 10:31 UTC. Suite 16,161 / 1,218 / 0.
- [ ] Not checked live: signed-in quote save, a real voice note, member 403 and admin 200 on the headshot upload.

## Brief 230 (21 Dec 2026)
- [x] Items 1-9 built and deployed; ten findings ignored as listed. Suite 16,209 / 1,219 / 0.
- [ ] Not run live: expired-admin 403s, own-request skips, member 403 on fetch-news and cron-clean-attempts.
- [ ] Code-level scan re-run started; list of open findings to follow.

## Brief 231 (21 Dec 2026)
- Done: items 1–4 built, 15 checks, suite 16,224 / 1,220 / 0, seven functions deployed 12:02 UTC, seven warning findings ignored with Ben's reasons.
- Waiting on Ben: approval card for ignoring the swing reviews finding (critical level needs his approval).
- Open: list every finding still open once both rescans finish.

## Brief 232 (21 Dec 2026)
- Done: triangles on the Top 100 compare chart, authorised test lines, 5 new checks, suite 16,229 / 1,221 / 0, screenshot, report.

## Brief 233 (21 Dec 2026)
- Done: items 1–5 built, 16 checks, suite 16,245 / 1,222 / 0, thirteen functions deployed 12:51 UTC, four findings ignored with Ben's reasons.
- Waiting on Ben: ruling on two held ignores (domain code made with Math.random; decline_golfer_verification_invite with no sign-in); his own check of the five admin screens.
- Open: start the code-level scan once this work is saved, then list every open finding.

## Brief 235 (21 Dec 2026)
- Done: items 1–7 built, 49 checks, suite 16,309 / 1,224 / 0, four screenshots, push router redeployed.
- Waiting on Ben: `position` in title_entered data; what `gap` holds for a race leader; `qualified_count` on races; whether the five title types join a settings group; confirm get_activity_feed returns the five types.
