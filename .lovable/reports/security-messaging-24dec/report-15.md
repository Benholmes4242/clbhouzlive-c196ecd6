# Security and messaging — report 15

26 December 2026, 17:41 UTC evidence and revised scope. Documentation only. No live SQL, migration, deployment, rotation, credential creation or Vault deletion occurred.

## Confirmed by Ben's live sweep

- All 29 JWT literals in cron commands are anon, not service_role. Every one of those jobs also reads INTERNAL_FN_SECRET from Vault. The public Bearer satisfies the platform gate; the internal secret authorises the receiver. Withdraw the privileged-key cron exposure inference: these copies are maintenance/rotation dependencies.
- Together with the two anon literals in the editorial wrapper and expired-blurb refresher, there are 31 live public-key copies to centralise. This is a different inventory from the historical repository scan's 31 added literals; the identical count does not make them the same objects.
- Notify's service_role literal is the sole privileged literal identified in the supplied live sweep and saved-source/history investigation. It is not a repository leak. Do not extrapolate the scoped scans into a guarantee about every deployed artifact, external secret store or backup.
- Notify drop is approved, not yet confirmed executed. No trigger was attached in statement 18. Its endpoint was intentionally retired on 20 December, not an outage to restore.
- Statement 22 is answered: job 51, refresh-course-mood-blurbs-monthly, active, 0 3 1 * * (first day of the month at 03:00). No repeat query needed.
- Metadata's setting is absent at session, role and database levels. Job 52 calls the receiving endpoint directly, not this wrapper. The wrapper has no scheduled purpose in the supplied evidence.

## Orphan decisions

### Notify

Drop, as approved. Ben runs three separate statements: pre-check; only if empty, DROP without CASCADE; verification expecting zero. A successful pre-check query is not the same as an empty result. No combined block that proceeds regardless of the result. No further key storage or receiver repair for this retired path.

### Metadata wrapper

Recommendation: drop trigger_video_metadata_backfill(), not wire it up. Job 52 already owns the direct endpoint path; repairing an unused second path adds a credential dependency without restoring a missing feature. Keep backfill-video-metadata and job 52 unchanged. This recommendation is not approval or evidence of a drop. Before a separate drop, verify function/trigger/policy dependencies as well as cron; no CASCADE. If Ben instead retains it, strict current_setting and removal of the catch-all warning must change together, and the credential source must be made valid. Neither half alone fixes it.

### Member Watch

No current app/edge caller was found in this turn's src/supabase-functions search. Statement 11's only supplied database caller is the editorial wrapper; the other three edges do not call Watch. No planned member surface is identified in the supplied briefs. Recommendation: retire get_watch_of_the_week(uuid,text) after the selector is installed and the switched wrapper is behaviourally verified. Do not spend work repairing and granting an orphan merely to keep it indefinitely.

The proposed scope is therefore thirteen member repairs, plus Watch retirement after verification. This supersedes the earlier fourteen-repair plan for Watch. Recheck dependencies immediately before its non-CASCADE drop. Older supported builds cannot be ruled out from current-source search; no oldest-active-build evidence has appeared. Report that residual compatibility uncertainty rather than claiming that nothing anywhere can call it. The other nine previously uncalled repair candidates retain their supported-build retirement condition and are still repaired now.

## Selector and Vault pass

1. Separate service-role-only editorial Watch selector, with eligible public authors and Everyone posts selected before ranking/LIMIT. Clip and Video also get both closed service-role grants and those visibility checks. Restricted content is not made safe by closing execution alone.
2. One new Vault anon_key, read with absent-means-raise, replaces the anon literal in trigger_watch_editorial_blurb_refresh and refresh_expired_course_mood_blurbs. Preserve INTERNAL_FN_SECRET checks; never substitute a service-role key.
3. Switch the weekly wrapper to the selector; Ben verifies after deployment. Receiver analysis uses explicitly labelled repository copies, not a claim about deployed source. Deployed-source access is no longer a blocking prerequisite.
4. After verified switch, retire member Watch; repair the remaining thirteen. Null id means verified caller, differing id refused, null session refused. Reuse msg_can_act_as for all five actor pairs. Keep the connection helper unchanged; per-member can_view_played_courses filters before names/counts/averages; names no minimum, both averages three distinct eligible members.

Refresher's counter should be named/documented as queued requests; its integer signature remains unchanged. It does not count confirmed refreshes. Preserve the existing pacing and cap; do not expand this into callback tracking. Statement 21's post-scoped cache check is still outstanding and its post_id gap stays report-only.

## Separate proposed brief — centralise cron public Bearers

Scope: only the 29 identified cron jobs. Read anon_key from Vault with an absent-means-raise guard, replacing each embedded public Bearer while preserving the current INTERNAL_FN_SECRET read, schedules, payloads and endpoint destinations. This is a reliability pass, not an emergency security response; do not fold it into the selector work or rotate a key during it.

Acceptance: inventory all 29 by job id/name; retain a private rollback copy without publishing credentials; compare schedules and payloads; verify zero JWT literals remain in the targeted commands and both Vault dependencies are guarded; behaviourally verify each receiver family after the switch. Supply Ben complete guarded statements separately when briefed. No cron command or credential-bearing function body is saved in this report.

The onboarding-nudge-sequence literal is now classified with the public-key maintenance pass by Ben's full cron sweep, not as an unclassified privileged secret. Its centralisation is still outstanding.

## Rotation planning — no rotation this weekend

Order: confirmed Notify drop, establish API-key scheme, prepare/verify consumers, then plan rotation. Historical dumps/backups still justify rotation planning; dropping the current literal does not erase them. Until Ben reports the API keys page, assume both legacy keys change together.

| Consumer | Inventory / consequence |
|---|---|
| Cron commands | 29 anon literals; separate centralisation brief |
| Database wrappers | Two anon literals; current Vault pass |
| Edge platform anon name | 49 files reported in the earlier source inventory; managed source, verify after any eventual rotation |
| Edge platform service-role name | 138 files reported in the earlier inventory; managed source, verify after eventual rotation |
| Vault service_role_key | Hand-stored copy must be refreshed or removed after consumer audit |
| Separate SUPABASE_SERVICE_ROLE | First rotation-plan priority: validate-prediction-field-status and gam-course-mapping-echo |
| Existing app builds | Compiled anon credential; release/update compatibility is required on legacy rotation |
| Dumps/backups | Historical privileged literal remains historical exposure, not cleared by function drop |

Nuance confirmed in this turn's source read: validate-prediction-field-status prefers SUPABASE_SERVICE_ROLE over the managed name (line 27), so a stale copy can override the replacement. gam-course-mapping-echo prefers the managed name and falls back to SUPABASE_SERVICE_ROLE (lines 73–74), so its stale-copy hazard is conditional. Both hand-stored consumers must be handled first; they do not have identical precedence. No code change was authorised or made to them here.

## Unchanged work and verification

- Statement 5 → nightly switch/test/deploy → statement 6 remains unchanged.
- Course-history view repair secondary, not cancelled. Typing drops, missing-object report, aggregate LIMIT bug, anon table grants and business-team grants retain their scopes.
- The 88 unnamed Vault rows remain untouched until writer/reference provenance is complete; saved connect-whs writes unnamed member passwords, not proof of orphaning.
- Brief 255 remains separately stopped at its existing lint error.
- No tests added, deleted, renamed, rewritten or run. Last verified full suite: 16,829 tests / 1,246 files / 0 failed. Brief 255's 14 additional tests / one file imply 16,843 / 1,247 only as an expected total, not a verified run. Documentation changes have zero test-count delta.
