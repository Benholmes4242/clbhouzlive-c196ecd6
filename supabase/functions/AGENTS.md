# supabase/functions

- Push titles are fixed phrases of at most 28 characters (_shared/pushCopy.ts); names, courses and detail go in the body. Enforced by pushTitleLength.test.ts.
- A WHS score's clbhouz course is read only through `whs_effective_golf_course` / `whs_effective_course_map` (see gam-evaluator/effectiveCourse.ts header), never the raw map, so one gate decides attribution everywhere.
- Stored handicap passwords are destroyed only through `_shared/vaultDeletion.ts` (record, forget, delete, background retry), so a delete that fails is never lost or silent.
- DP World standings come only from the rankings page's embedded payload through `scrape-tour-rankings/rankingsPage.ts` (season guard, MainGroup lookup), because the tour withdrew its JSON feed and a wrong-season or partial page must store nothing.
- A retired tour is named only in `_shared/tourRetirement.ts`; functions refuse it there (`refuseRetiredTour`, `activeSyncTours`, `activeTournamentRows`) before any request or write, so no function keeps its own tour branch.
- A record board rebuilt because a member's data went carries its reason through `_shared/rebuildReason.ts` (per request, stamped on the inserted rows), so the app and the database trigger both stay quiet and a played round still notifies.
- A round share card is addressed and removed only through `_shared/shareCardRemoval.ts`, which re-reads the post with the service role and removes `round/{post id}.png` only once the post is gone, so no caller can remove a live post's card.
- A WHS country is compared with a catalogue course only through `_shared/whsCountryVocabulary.ts` (country to a set of `sub_country` values, fail closed), because the two columns sit at different levels of geography and string equality flags correct matches.
- A maintenance function that opens a service-role client and takes no member's sign-in calls `requireInternalSecret` (`_shared/internalAuth.ts`) straight after the CORS preflight, because the anon key ships in the app and is a valid sign-in token for any function.
- When a failing England Golf sync alerts admins or stops is decided only in `_shared/whsSyncParking.ts` (thresholds, the `parked` status, the alert rows), so the worker, the old sweep and the app's wording cannot disagree on when a connection has stopped.
- Retired notification types are named only in `_shared/retiredNotifTypes.ts` (dispatcher sets them aside, push router sends a stray tap to Activity); the app's copy in `retiredActivityKinds.ts` is held equal by honoursPhase1.test.tsx, so no function keeps its own list.
