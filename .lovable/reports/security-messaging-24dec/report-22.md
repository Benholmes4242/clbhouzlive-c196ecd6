# Security and messaging — report 22: Watch grants and v1/v2 callers

27 December 2026, 07:54 UTC supplied ruling. Read-only source/history audit; documentation changes only. Live grant and cohort statements below are Ben's supplied evidence, not queries executed here.

**08:00 UTC correction — report 23 supersedes the holds below:** Ben's format findings close the image concern for twelve functions; only get_user_course_anchored_content awaits its full body. Current pg_proc evidence confirms get_continue_watching exists: the historical dropped record is not current authority and reconciliation is not a blocker. Grants are now explicitly 2 service-role editorial functions, 7 authenticated member functions and 3 invocation-conditioned v1 drop candidates; inconclusive v1 history means authenticated-only retention for one release cycle, not indefinite compatibility.

## Backfill conclusion and its limit

Accept the 22 April boundary as the end of a one-time image backfill, not evidence that an ordinary image writer broke that day. Pending/ready ordinary uploads follow the source's existing behaviour. The July source introduction and July first-observed row remain separate facts, not an inferred deployment date. No status promotion, replay or cleanup is authorised.

Qualify the universal statement that images have never had any completion path: optional image-edit processing does write complete in supabase/functions/process-image/index.ts:321–329. Its no-edit branch writes skipped (:120–138); src/services/imageProcessing.ts:35–49 only requests processing for edits. This does not establish that any live image actually completed through that path. Ben's supplied data may show none did; source alone cannot attribute every complete row to the backfill. The accurate ordinary-upload conclusion is: no automatic complete transition for unedited images was added by the April backfill.

No frontend image-status exclusion was found in report 21's requested paths. The alarming interpretation of 64.9% as missing member content is withdrawn; that percentage measures status vocabulary. Do not turn the source audit into a universal live visibility guarantee. Remaining database predicates and policies are held for Ben's evidence.

## Three pairs: current executable callers

Search covered current src, edge functions and other repository code, excluding generated types, saved SQL and report text from executable-caller classification. Remaining v1 mentions in adapter/review comments are not calls. No executable v1 caller was found for any pair; current hooks call v2, with no v1 fallback.

| Pair | Current app calls | Saved v1-to-v2 replacement | v1 disposition |
| --- | --- | --- | --- |
| get_long_form_videos / get_long_form_videos_v2 | v2 only: useHubLongFormVideos.ts:13 → HubVideoRow.tsx:259; useWatchVideos.ts:31 → WatchFeed.tsx:235 and ExploreMagazine.tsx:588 | ecb443425d, 20 July 2026 21:49:21 UTC | Drop candidate, not proven safe to drop |
| get_watch_mixed_grid / get_watch_mixed_grid_v2 | v2 only: useHubMixedGrid.ts:31 → HubMixedGrid.tsx:66 | 0496003433, 20 July 2026 21:49:10 UTC | Drop candidate, not proven safe to drop |
| get_watch_shorts / get_watch_shorts_v2 | v2 only: useHubQuickClips.ts:13 → HubClipsRow.tsx:187; useWatchClips.ts:32 → WatchFeed.tsx:236 | e2fd12cb1e, 20 July 2026 21:49:16 UTC | Drop candidate, not proven safe to drop |

WatchFeed is rendered by ExploreMagazine at :1402; AmateurPage.tsx:116 mounts ExploreMagazine and App.tsx:734 registers /amateur. The retained WatchHubV2 composition also mounts the three hub components at :32–41; WatchTab imports it. This identifies source consumers without claiming all retained hub components are reachable on the current published navigation.

The historical switches prove that older saved source called v1. They do not prove which builds were deployed, remain active or are supported. No explicit reason that the live v1 functions are retained for older builds is established. buildFreshness.ts:16–18 and :52–58 provide a dismissible update mechanism, not an enforced minimum supported version. Thus the answer to “is v1 retained for an older build?” is **unconfirmed for all three**, not yes or no by inference.

Before any v1 drop, Ben checks live function/policy/view/trigger/cron dependencies and sufficiently reliable invocation/supported-build evidence. Missing telemetry is not zero use. If those checks establish no remaining caller, the three v1 functions leave the hardening inventory via separately approved non-CASCADE drops. Until then keep them explicitly listed, not silently removed or granted PUBLIC for compatibility.

## Expanded grants inventory — one pass, not a new blanket rule

Ben reports PUBLIC EXECUTE on these twelve:

1. get_clip_of_the_week
2. get_long_form_videos
3. get_long_form_videos_v2
4. get_user_course_anchored_content
5. get_video_of_the_week
6. get_watch_hub_counts
7. get_watch_mixed_grid
8. get_watch_mixed_grid_v2
9. get_watch_most_loved_this_week
10. get_watch_of_the_week
11. get_watch_shorts
12. get_watch_shorts_v2

Fold all twelve into the existing grants/dependency pass. Clip and Video already belonged to it; this is twelve total in this supplied family, not twelve additional functions. The separate new editorial selector is another object. Do not add these counts to the thirteen member repairs as if the sets were disjoint.

PUBLIC EXECUTE establishes an inherited ability to invoke; it does not by itself establish successful data disclosure through every handler. Bodies, caller checks and visibility remain per-function evidence. Member-facing v2 hooks above must not become service-role-only: the existing browser callers need their explicitly justified member grant and server enforcement. Service-role-only remains the rule for Clip/Video editorial picks and the separate unpersonalised Watch editorial selector. Member Watch retains its invocation-conditioned retirement/authenticated-only one-release repair rule after the verified wrapper switch. Determine every other function's legitimate audience from its own callers/body, preserving deliberately public catalogue reads; never blanket-revoke by name.

Every approved revoke names all three roles in this order: `from public, anon, authenticated`, then grants only the justified role. Verify effective privileges, not merely statement success. Check policy dependencies before revoking. No grant, revoke or drop was executed or drafted as SQL here.

## Four format predicates still held

Ben is obtaining full derived_format predicates for get_watch_hub_counts, get_watch_most_loved_this_week, get_user_course_anchored_content and get_continue_watching. Sixty characters do not establish their complete media branches. A null-format OR branch may admit images, but that is not a confirmed excluded-image path without the surrounding body.

No current app/edge get_continue_watching caller was found. Its earlier recorded drop conflicts with its appearance in the supplied current sweep; treat current existence/identity as requiring reconciliation by Ben, not as proof either that the earlier drop failed or that it was recreated. Do not restore, repair or drop it from this excerpt. Closed execution does not settle its media predicate.

Hold action until Ben's predicates arrive. If a live, used image path requires complete, quantify that path separately; if every path is video/clip-scoped, close this remaining image question. Editorial picks already exclude images and stay closed on that issue.

## Confirmed selector and all unchanged holds

Selector: no p_user_id, p_mood, played/follows CTEs or personalisation; score ordering `((likes * 1.5) + (comments * 3.0)) / GREATEST(1, age_in_days)`; derived_format clip/video plus processing_status complete; settled public-author/public-post visibility checks; service_role only. This records the specification, not a database function body or implementation.

The proposed floor >= 3 remains unapproved. Existing threshold, window and course gate stay unchanged. Withholding versus combining the video slot remains Ben's decision with both views available; no sparse default, wider window, merge or removal is shipped.

Preserve statement 25 cache constraints/indexes/triggers; 24a invocation evidence; 23a dependency check and metadata-wrapper drop sequence; selector → wrapper switch/verification → thirteen member repairs and conditional member Watch handling; both closed editorial grants and all-three public-content checks; msg_can_act_as reuse for viewer/actor; two-body Vault pass, 29 cron commands separately; validate-prediction-field-status first before rotation; key scheme with Ben; 88 unnamed Vault rows untouched pending every creator; agreed-but-unimplemented 03:26 daily expired-only refresh; post_id carry-through after calibration; separate bounded-worker brief; statement 5 → nightly switch → statement 6.

## Verification and files

Changed report-22.md, roadmap.md and the memory ledger/index only. No app/edge source or tests changed; no files deleted; no SQL, migration, deployment, schedule, grant, media-row or credential action. Source searches and three historical diffs exercised this audit. No browser, lint or test run is needed to claim application behaviour because none was changed or claimed checked here. Last verified full suite remains 16,882 tests / 1,249 files / zero failures; this request adds zero tests/files to that inventory.