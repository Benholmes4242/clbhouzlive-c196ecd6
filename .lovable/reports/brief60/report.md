# Brief 60 — Find your coach includes verified teaching pros

Status: STOPPED before the four shards. Two existing tests break, and one typecheck error remains. None of the three was edited.

## Stops
1. `src/test/cb116NameCoach.test.tsx:16` — typecheck TS2305 on the removed `searchCoachBusinesses` import. FIXED after a platform build-error instruction: the unused name was removed from the import. No assertion changed.
2. `src/test/cb116NameCoach.test.tsx:70` "edit not-set opens find and exact category-filtered search opens name sheet". It asserts the direct business_accounts query:
   `expect(state.filters).toContainEqual(['eq',['is_deleted',false]]); expect(state.filters).toContainEqual(['in',['category',['Golf Academy','Coach / Instructor']]]); expect(state.filters).toContainEqual(['limit',[20]]);`
   and seeds results through `state.search` on `from()`. Fails: the result never appears because the search now goes through `rpc('search_coaches')`.
3. `src/test/brief59EditProfile.test.tsx` "Coach and Golf Academy results render a subtitle that is not the key" (Brief 59 §3.3, added this session, not yet accepted). Its supabase mock serves results from `from().limit()`, so after §2.1 no result renders.
Proposed changes (need Ben's OK): in (1) drop `searchCoachBusinesses` from the import. In (2) seed `search_coaches` in the rpc mock and replace the three filter assertions with `['search_coaches', { p_query: 'Kes' }]`. In (3) serve the two rows as `search_coaches` rpc data (kind 'business', subtitle = category). The structural assertions stay the same.
Still open from Brief 59: `ep3EditProfileGolf.test.tsx:55`.

## Done
- §1 contracts: `CoachCandidate`, `CoachTarget`. MemberCoach/MyCoach have `kind`, `coach_user_id` and `business_id: string | null`. `kind` and `coach_user_id` are typed optional so existing fixtures still compile; the server always returns them. Added `coachId` and `coachRoute`.
- §2 `searchCoaches` calls `search_coaches({ p_query })` through coachRpc. Query key is `['coach-search', trimmed]`. The direct table read is gone. Rows keep their layout. Pro names go through InlineProMemberName, where PRO takes precedence over the tick. Pro subtitle is `coach.teachingPro` (· club when set); business subtitle uses the Brief 59 keys. Server order is kept. `name_coach` sends exactly one id. Switching line and titles use candidate.name.
- §2.3 searchEmptyBody: updated in en only. de/en-XA/es/ja/ko have no such key, so nothing was added there.
- §3 useInvalidateCoach takes the new and old coach ids. Name, options and stop all pass `coachId`. stop_coach and set_coach_options arguments are unchanged. CoachProfileLine: a business keeps "Coached at" and the business route. A pro shows `coach.coachedBy` + name + PRO badge and goes to `/profile/{slug||id}`. Both use the 18px squircle. New keys were added to all six locales.

## §1.4 readers
- `BusinessYouCard.tsx:160` `coachQuery.data?.business_id === business.id`: a pro's null never matches a business. Correct.
- `BusinessCoachCards.tsx:17` BusinessCoachInvite: the same comparison, correct as is.
- `EditProfileCompletion.tsx:20`: reads only `!!coach.data`.
- `CoachSheets.tsx` CoachManageSheet/YourCoachRow: name and logo_url. Invalidation now uses coachId (was business_id).
- `copy.ts` coachSentences: started_at/index/change only.
- `CoachProfileLine`: now routes through coachRoute.

## Tests
New `src/test/brief60CoachPros.test.tsx`: 8 tests, all pass. Focused coach/edit-profile runs: the three failures above, everything else green.
Baseline 11,090 / 987. With Brief 59 (+16/+1) and 60 (+8/+1), expected 11,114 / 989 once the stops are resolved. Not yet run.

## Screenshots
Held until the stops are resolved. They need signed-in data (Thomas Muchmore) from the live search_coaches.
