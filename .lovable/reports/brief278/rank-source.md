# Brief 278 — where the rank fields come from (30 Dec 2026)

Read-only. No SQL run, no columns, queries or generated types added.

## Sources read
- Column definitions: supabase/migrations/20250613060424 (global_rank, regional_rank INTEGER, no comment, no scope column).
- Seeds: 20250618183830 / 191318 ("GB&I Top 100" → regional_rank), 20250619152105 (GB&I rows with global_rank + regional_rank; US rows inserted with regional_rank NULL, then usa_rank set by name), 20250619153408 ("USA ranks 30-100" → usa_rank).
- Lists: 20251116143826 seeds top100_lists: global / gb-i / usa / europe; course_top100_memberships(course_id, list_id, rank).
- Backfill 20251116135805: usa_rank → usa list; regional_rank → gb-i when region='britain-ireland', → europe when region='europe'; nothing reads regional_rank for any other course.
- src/lib/courses/listRank.ts header: memberships are the authority; the three golf_courses columns are "denormalised, no writer".

## Live catalogue (328 courses with any rank column)
- global_rank: 99 set, all 99 equal the Global list membership.
- usa_rank: 100 set, all 100 equal the USA list membership.
- regional_rank: 285 set — 100 equal GB&I membership, 97 equal Continental Europe membership, 86 on US courses match no list, 2 Portuguese courses match no list (Dom Pedro Old Course 74 vs Europe #68; Old Course Vilamoura 68 with no membership).
- Of the 86 US values: 2 happen to equal the course's Global rank, 8 its USA rank; the rest equal neither. No file in the repository writes regional_rank for a US course.
- No course is on both the GB&I and Europe lists.

## Royal Cinque Ports Golf Club (c0ec892a-e632-44a9-adab-7b9e746daa7c)
global_rank 67 · regional_rank 30 · usa_rank null. Memberships: Global #67, GB&I #30.
