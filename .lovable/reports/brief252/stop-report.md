# Brief 252 — stop report

## Checks

Baseline: Brief 251, 16,737 tests / 1,241 files / 0 failed. New brief252.test.tsx: 29 passed. Full suite: 16,753 tests / 1,242 files / 61 failed / 16,692 passed. Each part was committed before the next started. Count delta: +29 new tests, minus 13 from the authorised replacement of brief247 §2 (14 cases replaced by one): net +16; no other file count changed.

| Part | Total | Passed | Failed | Files |
|---|---:|---:|---:|---:|
| shard-1 | 4051 | 4035 | 16 | 311 |
| shard-2 | 4108 | 4100 | 8 | 311 |
| shard-3 | 4293 | 4291 | 2 | 311 |
| shard-4 | 4301 | 4266 | 35 | 309 |

Typecheck: blocked by 14 protected Top 10% test values in brief241, brief247, brief250 and honoursPhase3. Exact tool output: typecheck-stop.txt. No application type error appears in that output. Lint: exit 1, 3,537 errors / 3,340 warnings (Brief 251 reported 3,536 / 3,329). This is not an unchanged-backlog result: changed code adds lint findings, including RegionRails.tsx:170,172 literal text and composerGolfRules.ts:22,31 date formatting. Production build: exit 0, built in 54.89s; this does not clear typecheck. Browser verification: not yet performed.

## Part 1c — retained pending ruling

No requested files were deleted. CourseStatusMark.tsx remains because brief247.test.ts:492 pins it as the file owning onClick; courseStatusesCache.ts remains because brief247.test.ts:41 imports invalidateCourseStatuses. useCourseStatuses.ts is still imported by CourseStatusMark.tsx. The .cs-name and .cs-mark rules therefore remain with that component. No production list caller remains after Part 1a. The database function was not touched.

## Part 6f — remaining hits

Exact search: `rg -n "top10|Top 10%|10%" src/features/status src/features/course-status src/features/honours src/features/pro-verification src/features/activity-v2`.

```text
src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts:67:  { name: 'honour_earned', row: { notif_type: 'honour_earned', data: { kind: 'top100', scope_key: 'gb-i', tier: 'bronze', value: 27, honour_event_id: 7 } } },
src/features/activity-v2/utils/__tests__/notifRoute.parity.test.ts:69:  { name: 'status_risk', row: { notif_type: 'status_risk', data: { tier: 'top10', pct: '10%', index: -0.3, line: -0.2 } } },
src/features/honours/useTitles.ts:32:        return { ...out, held: list(out.held), races: list(out.races), top100_progress: list(out.top100_progress) };
src/features/activity-v2/retiredActivityKinds.ts:21:  return d.tier === 'top10' || d.pct === '10%';
src/features/honours/titleTypes.ts:3:export type TitleKind = 'county' | 'top100';
src/features/honours/titleTypes.ts:43:  minimum_top100: number | null;
src/features/honours/titleTypes.ts:47:  top100_progress: Top100Progress[];
src/features/honours/honourTypes.ts:7:  | 'courses_played' | 'top100' | 'courses_rated' | 'hole_photos' | 'eagles'
src/features/honours/honourTypes.ts:10:  | 'wins' | 'top10s' | 'world_rank' | 'golfers_coached' | 'golfers_improved';
src/features/honours/honourTypes.ts:60:  /* Brief 245: wins and top10s. */
src/features/activity-v2/components/ledgerKinds.tsx:66: * a 10% tint that reads on white disappears on #15171F, so each is lifted.
src/features/honours/honourRules.ts:17:  'wins', 'top10s', 'world_rank', 'golfers_improved', 'golfers_coached',
src/features/honours/honourRules.ts:19:  'top100:global', 'top100:gb-i', 'top100:europe', 'top100:usa',
src/features/honours/honourRules.ts:24:  row.kind === 'top100' ? `top100:${row.scope_key || 'global'}` : row.kind;
src/features/honours/honourRules.ts:26:export const PRO_HONOUR_ORDER = ['wins', 'top10s', 'world_rank', 'golfers_improved', 'golfers_coached'] as const;
src/features/honours/honourRules.ts:69:export const TOUR_PRO_CLOSEST = ['top10s', 'world_rank', 'wins'] as const;
src/features/honours/honourRules.ts:100:export function top100ListLine(value: number, bronze: number): string {
src/features/honours/honourRules.ts:107:export function top100ListRow(p: { value: number; tier: string | null; bronze: number | null; next_tier?: string | null; next_at?: number | null }): Top100ListRow | null {
src/features/honours/honourRules.ts:112:    return { tier: 'bronze', locked: true, line: top100ListLine(value, bronze), bar: barWidth(value, bronze) };
src/features/honours/honourRules.ts:137:  top100: ['course', 'courses'],
src/features/honours/honourRules.ts:147:  top10s: ['top 10', 'top 10s'],
src/features/honours/honourRules.ts:164:  if (d.kind === 'top100') return `${lead} · ${value} of ${TOP100_LIST_SIZE}`;
src/features/honours/honourRules.ts:202:    case 'top100':
src/features/honours/honourRules.ts:285:    case 'top100': return [item.rank != null ? `No. ${item.rank}` : '', item.how ?? ''].filter(Boolean).join(' · ');
src/features/honours/honourRules.ts:306:  if (kind === 'top100') return 'See the list';
src/features/honours/honourRules.ts:307:  if (kind === 'wins' || kind === 'top10s') return total > 0 ? `See all ${total} ${total === 1 ? 'event' : 'events'}` : 'See all events';
src/features/honours/honourRules.ts:330:/** `?honour={kind}` or `?honour=top100:{scope}`. */
src/features/honours/honourRules.ts:356:export const isResultsHonour = (kind: string): boolean => kind === 'wins' || kind === 'top10s';
src/features/honours/HonoursSection.tsx:12:import { closestBar, closestLine, closestNext, closestNextWithFill, earnedInOrder, grouped, honourKey, lowerIsBetter, proClosestNext, tileLabel, top100ListRow, type ClosestRow, type HonourTarget, type ProHonourKind } from './honourRules';
src/features/honours/HonoursSection.tsx:144:  const lists = titlesOwn && titles ? titles.top100_progress.filter((p) => top100ListRow(p) != null) : [];
src/features/honours/HonoursSection.tsx:209:          {lists.length > 0 && <Top100Lists rows={lists} onOpen={(p) => setOpen({ kind: 'top100', scope: p.scope_key,
src/features/honours/HonoursSection.tsx:210:            seed: data.honours.find((row) => row.kind === 'top100' && scopeOf(row) === p.scope_key) })} />}
src/features/honours/HonourSheet.tsx:39:    const saved = JSON.parse(sessionStorage.getItem('top100-last-filters') ?? '{}') ?? {};
src/features/honours/HonourSheet.tsx:40:    sessionStorage.setItem('top100-last-filters', JSON.stringify({ ...saved, list: scope || 'global' }));
src/features/honours/HonourSheet.tsx:84:  const showButton = !proKind && !!detail && (kind === 'top100' ? true : total > DETAIL_PAGE && !(all && full.data));
src/features/honours/HonourSheet.tsx:179:                if (kind === 'top100') { rememberTop100List(scope); onClose(); afterSheetHistorySettled(() => navigate('/courses?tab=top100')); return; }
src/features/honours/HonourMedal.tsx:21:  top100: <><path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7z" /><path d="M9.2 12.2l2 2 3.8-4" /></>,
src/features/honours/HonourMedal.tsx:34:  top10s: <path d="M5 20v-7h4v7M10 20V7h4v13M15 20v-4.5h4V20" />,
```

The retiredActivityKinds hit intentionally recognises and hides legacy Top 10% notifications. ledgerKinds has an unrelated 10% tint comment. Remaining top100 and top10s matches mean Top 100 lists and tour-pro Top 10 results, not the retired status tier.

## Existing failing assertions — unchanged, ruling requested

The 61 entries match the final full suite as well as the focused run. Each entry quotes the current assertion and the tool error; proposals below have not been applied.

### src/test/brief206.test.tsx — §2 the signed-off type, read from the stylesheet 320pt: the golfer keeps face + gap + 40px before the figures can squeeze it

`src/test/brief206.test.tsx:82:97`
```tsx
const rule = (selector: string) => { const at = css.indexOf(`${selector} {`); if (at < 0) throw new Error(`No rule ${selector}`); return css.slice(at, css.indexOf('}', at)); };
```
`src/test/brief206.test.tsx:294:79`
```tsx
  const has = (selector: string, ...declarations: string[]) => { const body = rule(selector); for (const d of declarations) expect(body).toContain(d); };
```
`src/test/brief206.test.tsx:310:91`
```tsx
  it('320pt: the golfer keeps face + gap + 40px before the figures can squeeze it', () => has('[data-card-narrow] .played206-who', 'min-width:70px'));
```
Tool output:
```text
Error: No rule [data-card-narrow] .played206-who
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief206.test.tsx — §2 the signed-off type, read from the stylesheet row, golfer and figures

`src/test/brief206.test.tsx:294:138`
```tsx
  const has = (selector: string, ...declarations: string[]) => { const body = rule(selector); for (const d of declarations) expect(body).toContain(d); };
```
`src/test/brief206.test.tsx:302:5`
```tsx
    has('.played206-row', 'display:flex', 'align-items:flex-end', 'gap:14px', 'margin-top:12px', 'padding-top:11px', 'border-top:1px solid rgba(255,255,255,.16)');
```
Tool output:
```text
AssertionError: expected '.played206-row { display:flex; align-…' to contain 'align-items:flex-end'
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief206.test.tsx — §2.8 figures per lead posts only: VIDEOS and PHOTOS; 0 drops out; both 0 → none; singular at 1

`src/test/brief206.test.tsx:257:49`
```tsx
    expect(figures(mountCard(posts).container)).toEqual([['2', 'Videos'], ['5', 'Photos']]);
```
Tool output:
```text
AssertionError: expected [] to deeply equal [ Array(2) ]
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief206.test.tsx — §2.8 figures per lead review leads: 8.5 /10 over RATED on the portrait card

`src/test/brief206.test.tsx:248:32`
```tsx
    expect(figures(container)).toEqual([['8.5/10', 'Rated']]);
```
Tool output:
```text
AssertionError: expected [] to deeply equal [ [ '8.5/10', 'Rated' ] ]
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief206.test.tsx — §2.8 figures per lead review leads: 8.5 /10 over RATED on the square card

`src/test/brief206.test.tsx:248:32`
```tsx
    expect(figures(container)).toEqual([['8.5/10', 'Rated']]);
```
Tool output:
```text
AssertionError: expected [] to deeply equal [ [ '8.5/10', 'Rated' ] ]
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief206.test.tsx — §2.8 figures per lead round leads: gross over GROSS, then to par over TO PAR

`src/test/brief206.test.tsx:234:32`
```tsx
    expect(figures(container)).toEqual([['82', 'Gross'], ['+11', 'To par']]);
```
Tool output:
```text
AssertionError: expected [] to deeply equal [ [ '82', 'Gross' ], …(1) ]
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief206.test.tsx — §2.8 figures per lead round with no gross: no figures; gross but no par: GROSS only

`src/test/brief206.test.tsx:241:73`
```tsx
    expect(figures(mountCard(group([round('r', 82, null)])).container)).toEqual([['82', 'Gross']]);
```
Tool output:
```text
AssertionError: expected [] to deeply equal [ [ '82', 'Gross' ] ]
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief206.test.tsx — §2.8 figures per lead the golfer is drawn by the app at 22, with the pro badge kept

`src/test/brief206.test.tsx:272:103`
```tsx
    expect(container.querySelector('[data-card-golfer] [data-face]')?.getAttribute('data-face-size')).toBe('22');
```
Tool output:
```text
AssertionError: expected undefined to be '22' // Object.is equality
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief207.test.tsx — §3 no later swaps the picture is pinned through a refetch with a newer item and a change of displayed activity; pill, golfer and figures still update

`src/test/brief207.test.tsx:258:71`
```tsx
    expect(v.container.querySelector('[data-card-figure="Gross"] b')).toHaveTextContent('76');
```
Tool output:
```text
Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m

[31mreceived[39m value must be a Node.
Received has type:  Null
Received has value: [31mnull[39m
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief222.test.tsx — 7.1 course card sizes the card type follows the mock: name 19/700 on two lines, place 13, golfer 13/600, rating 18 with /10 at 12 and RATED at 9

`src/test/brief222.test.tsx:184:94`
```tsx
    const rule = (selector: string) => { const at = css.indexOf(`${selector} {`); expect(at).toBeGreaterThan(-1); return css.slice(at, css.indexOf('}', at)); };
```
`src/test/brief222.test.tsx:189:12`
```tsx
    expect(rule('.played206-member')).toContain('font-size:13px');
```
Tool output:
```text
AssertionError: expected -1 to be greater than -1
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/brief241.test.tsx — Brief 241 item 1: the plate beside a name InlineProMemberName: the verified tick and the plate show together, tick first

`src/test/brief241.test.tsx:148:56`
```tsx
      await waitFor(() => expect(plate(container)).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief241.test.tsx — Brief 241 item 1: the plate beside a name InlineProMemberName: top10 shows the bronze plate reading 10%, at the small PRO size, with no text after it

`src/test/brief241.test.tsx:122:56`
```tsx
      await waitFor(() => expect(plate(container)).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief241.test.tsx — Brief 241 item 1: the plate beside a name ProMemberName: the verified tick and the plate show together, tick first

`src/test/brief241.test.tsx:148:56`
```tsx
      await waitFor(() => expect(plate(container)).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief241.test.tsx — Brief 241 item 1: the plate beside a name ProMemberName: top10 shows the bronze plate reading 10%, at the small PRO size, with no text after it

`src/test/brief241.test.tsx:122:56`
```tsx
      await waitFor(() => expect(plate(container)).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief241.test.tsx — Brief 241 item 1: the plate beside a name the label names the tier held

`src/test/brief241.test.tsx:179:90`
```tsx
    expect([statusMarkLabel('top1'), statusMarkLabel('top5'), statusMarkLabel('top10')]).toEqual([
```
Tool output:
```text
AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief244.test.tsx — Brief 244: marks beside a name InlineProMemberName: a WAGR link gives no tick; a verified member's tick still shows, before the plate

`src/test/brief244.test.tsx:93:59`
```tsx
      await waitFor(() => expect(plate(cell('both'))).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief244.test.tsx — Brief 244: marks beside a name ProMemberName: a WAGR link gives no tick; a verified member's tick still shows, before the plate

`src/test/brief244.test.tsx:93:59`
```tsx
      await waitFor(() => expect(plate(cell('both'))).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief244.test.tsx — Brief 244: marks beside a name ProOrVerifiedMark: a WAGR link gives no tick; a verified member's tick still shows, before the plate

`src/test/brief244.test.tsx:93:59`
```tsx
      await waitFor(() => expect(plate(cell('both'))).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §1 the course page hero line top10 reads its own words and plate

`src/test/brief247.test.ts:106:55`
```tsx
    await waitFor(() => expect(text('.st-line-text')).toBe(words));
```
Tool output:
```text
AssertionError: expected null to be 'Top 10% of courses on clbhouz' // Object.is equality

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §3 the course card top10: plate, title, place, the two rows and the ladder with its rung on

`src/test/brief247.test.ts:170:68`
```tsx
    await waitFor(() => expect(q('[data-course-status-card]')).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §3 the course card top1: plate, title, place, the two rows and the ladder with its rung on

`src/test/brief247.test.ts:180:8`
```tsx
      .toEqual([['top1', String(tier === 'top1'), 'Top 1%', 'top 2 of 285'], ['top5', String(tier === 'top5'), 'Top 5%', 'top 14'], ['top10', String(tier === 'top10'), 'Top 10%', 'top 26']]);
```
Tool output:
```text
AssertionError: expected [ …(2) ] to deeply equal [ …(3) ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §3 the course card top5: plate, title, place, the two rows and the ladder with its rung on

`src/test/brief247.test.ts:180:8`
```tsx
      .toEqual([['top1', String(tier === 'top1'), 'Top 1%', 'top 2 of 285'], ['top5', String(tier === 'top5'), 'Top 5%', 'top 14'], ['top10', String(tier === 'top10'), 'Top 10%', 'top 26']]);
```
Tool output:
```text
AssertionError: expected [ [ 'top1', 'false', …(2) ], …(1) ] to deeply equal [ [ 'top1', 'false', …(2) ], …(2) ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §4 the club profile line more than one claimed course: the course name and its dot lead, in the muted colour

`src/test/brief247.test.ts:231:68`
```tsx
    await waitFor(() => expect(q('[data-course-status-line]')).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §4 the club profile line one claimed course: the plain line, and the tap opens that course's card

`src/test/brief247.test.ts:220:68`
```tsx
    await waitFor(() => expect(q('[data-course-status-line]')).not.toBeNull());
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §5 Rating status in Insights, team only at risk: the edge in the held tier's colour, score and line with two decimals, no scale

`src/test/brief247.test.ts:296:58`
```tsx
    expect(card().getAttribute('data-course-team-card')).toBe('risk');
```
Tool output:
```text
AssertionError: expected 'not_in' to be 'risk' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §5 Rating status in Insights, team only chasing: the held plate, the next line, the figure in white and the scale between the two lines

`src/test/brief247.test.ts:270:58`
```tsx
    expect(card().getAttribute('data-course-team-card')).toBe('chasing');
```
Tool output:
```text
AssertionError: expected 'not_in' to be 'chasing' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §5 Rating status in Insights, team only more than one claimed course: each card's sub line leads with the course, in the order returned

`src/test/brief247.test.ts:351:68`
```tsx
    expect(qa('[data-course-team-sub]').map((s) => s.textContent)).toEqual(["St George's Hill · Red & Blue · You hold Top 10% · 15th of 285", "St George's Hill · Green · Score 8.62 · 30th of 285"]);
```
Tool output:
```text
AssertionError: expected [ …(2) ] to deeply equal [ …(2) ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §5 Rating status in Insights, team only no ratings: the dimmed bronze plate, no figure, and the one action shares the rating link

`src/test/brief247.test.ts:336:48`
```tsx
      expect(text('[data-course-team-title]')).toBe('Top 10% next');
```
Tool output:
```text
AssertionError: expected 'Top 5% next' to be 'Top 10% next' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §5 Rating status in Insights, team only the state rule

`src/test/brief247.test.ts:370:66`
```tsx
    expect([CHASING, RISK, TOP, NOT_IN, UNRATED].map(teamState)).toEqual(['chasing', 'risk', 'top1', 'not_in', 'unrated']);
```
Tool output:
```text
AssertionError: expected [ 'not_in', 'not_in', 'top1', …(2) ] to deeply equal [ 'chasing', 'risk', 'top1', …(2) ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief247.test.ts — Brief 247 §7 the business Activity rows course_status_risk: the held tier's plate and the same destination

`src/test/brief247.test.ts:459:102`
```tsx
    expect(q('[data-status-activity-plate] [data-status-plate]')!.getAttribute('data-status-plate')).toBe('top10');
```
Tool output:
```text
AssertionError: expected 'top5' to be 'top10' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief250.test.tsx — Brief 250: the badges keep their markup status plate top10 (bronze, 10%) at big

`src/test/brief250.test.tsx:84:45`
```tsx
    expect(plate.getAttribute('data-kind')).toBe(kind);
```
Tool output:
```text
AssertionError: expected null to be 'bronze' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief250.test.tsx — Brief 250: the badges keep their markup status plate top10 (bronze, 10%) at large

`src/test/brief250.test.tsx:84:45`
```tsx
    expect(plate.getAttribute('data-kind')).toBe(kind);
```
Tool output:
```text
AssertionError: expected null to be 'bronze' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/brief250.test.tsx — Brief 250: the badges keep their markup status plate top10 (bronze, 10%) at small

`src/test/brief250.test.tsx:84:45`
```tsx
    expect(plate.getAttribute('data-kind')).toBe(kind);
```
Tool output:
```text
AssertionError: expected null to be 'bronze' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/coursesRecentlyPlayed79A.test.tsx — 79A card activity omits to-par when course par is unknown

`src/test/coursesRecentlyPlayed79A.test.tsx:135:60`
```tsx
    expect(container.querySelector('[data-card-round] b')).toHaveTextContent('85');
```
Tool output:
```text
Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m

[31mreceived[39m value must be a Node.
Received has type:  Null
Received has value: [31mnull[39m
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/coursesRecentlyPlayed79A.test.tsx — 79A card activity posts show the latest poster and the media count figures

`src/test/coursesRecentlyPlayed79A.test.tsx:152:116`
```tsx
    expect([...container.querySelectorAll('[data-activity-stat] [data-card-figure]')].map((el) => el.textContent)).toEqual(['1Video', '15Photos']);
```
Tool output:
```text
AssertionError: expected [] to deeply equal [ '1Video', '15Photos' ]
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/coursesRecentlyPlayed79A.test.tsx — 79A card activity review rating is the Rated figure with no quote or round line

`src/test/coursesRecentlyPlayed79A.test.tsx:142:86`
```tsx
    expect(container.querySelector('[data-card-rating] [data-card-figure="Rated"]')).toHaveTextContent('9.0/10Rated');
```
Tool output:
```text
Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m

[31mreceived[39m value must be a Node.
Received has type:  Null
Received has value: [31mnull[39m
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/coursesRecentlyPlayed79A.test.tsx — 79A card activity round wins over one review and four posts on a three-round course

`src/test/coursesRecentlyPlayed79A.test.tsx:158:61`
```tsx
    expect(container.querySelectorAll('[data-card-round]')).toHaveLength(1);
```
Tool output:
```text
AssertionError: expected  to have a length of 1 but got +0
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/coursesRecentlyPlayed79A.test.tsx — 79A card activity uses one latest round, actual gross and known to-par

`src/test/coursesRecentlyPlayed79A.test.tsx:127:61`
```tsx
    expect(container.querySelectorAll('[data-card-round]')).toHaveLength(1);
```
Tool output:
```text
AssertionError: expected  to have a length of 1 but got +0
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/coursesRecentlyPlayed79A.test.tsx — 79A ruled rails and shell background activity refreshes lower cards without replacing their load-time seen ordering

`src/test/coursesRecentlyPlayed79A.test.tsx:121:118`
```tsx
    expect(v.container.querySelector('[data-region-rail="abroad"] [data-rail-course="nation"] [data-card-round] b')).toHaveTextContent('79');
```
Tool output:
```text
Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m

[31mreceived[39m value must be a Node.
Received has type:  Null
Received has value: [31mnull[39m
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/honoursPhase3.test.tsx — Brief 227 §2 the status plate top10 is the bronze plate reading 10%

`src/test/honoursPhase3.test.tsx:111:45`
```tsx
    expect(plate.getAttribute('data-kind')).toBe(kind);
```
Tool output:
```text
AssertionError: expected null to be 'bronze' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §4 the status sheet the ladder has three rows with their lines, and only top1 is lit when held

`src/test/honoursPhase3.test.tsx:224:66`
```tsx
    expect(rungs.map((r) => r.getAttribute('data-status-rung'))).toEqual(['top1', 'top5', 'top10']);
```
Tool output:
```text
AssertionError: expected [ 'top1', 'top5' ] to deeply equal [ 'top1', 'top5', 'top10' ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §4 the status sheet the ladder has three rows with their lines, and only top10 is lit when held

`src/test/honoursPhase3.test.tsx:224:66`
```tsx
    expect(rungs.map((r) => r.getAttribute('data-status-rung'))).toEqual(['top1', 'top5', 'top10']);
```
Tool output:
```text
AssertionError: expected [ 'top1', 'top5' ] to deeply equal [ 'top1', 'top5', 'top10' ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §4 the status sheet the ladder has three rows with their lines, and only top5 is lit when held

`src/test/honoursPhase3.test.tsx:224:66`
```tsx
    expect(rungs.map((r) => r.getAttribute('data-status-rung'))).toEqual(['top1', 'top5', 'top10']);
```
Tool output:
```text
AssertionError: expected [ 'top1', 'top5' ] to deeply equal [ 'top1', 'top5', 'top10' ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line (a) women under the minimum: no plate, the count, the bar and the ordinal of the minimum

`src/test/honoursPhase3.test.tsx:287:45`
```tsx
    expect(text('[data-status-next-body]')).toBe("Women are ranked against women. The Top 1%, 5% and 10% switch on by themselves the day the 30th woman connects a handicap, and you'll get a push if you're in.");
```
Tool output:
```text
AssertionError: expected 'Women are ranked against women. The T…' to be 'Women are ranked against women. The T…' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line (b) at risk: the held tier's edge, the margin "inside the line", no scale

`src/test/honoursPhase3.test.tsx:297:41`
```tsx
    await waitFor(() => expect(state()).toBe('b'));
```
Tool output:
```text
AssertionError: expected 'e' to be 'b' // Object.is equality

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line (d) chasing: the held plate, the gap "to go", both ticks labelled, and the you dot placed by index

`src/test/honoursPhase3.test.tsx:340:41`
```tsx
    await waitFor(() => expect(state()).toBe('d'));
```
Tool output:
```text
AssertionError: expected 'e' to be 'd' // Object.is equality

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line (e) not in yet: the dimmed 10% plate, both ticks with only the right one labelled, and the you dot fixed at 30%

`src/test/honoursPhase3.test.tsx:378:53`
```tsx
    expect(plate.getAttribute('data-status-plate')).toBe('top10');
```
Tool output:
```text
AssertionError: expected 'top5' to be 'top10' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line (e) the dot stays at 30% whatever the gap, while (d) still moves with the index

`src/test/honoursPhase3.test.tsx:401:41`
```tsx
    await waitFor(() => expect(state()).toBe('d'));
```
Tool output:
```text
AssertionError: expected 'e' to be 'd' // Object.is equality

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line precedence: (a) pool not live, then (b) at risk, then (c) top 1%, then (d) chasing, then (e) not in

`src/test/honoursPhase3.test.tsx:253:36`
```tsx
    expect(nextLineState(AT_RISK)).toBe('b');
```
Tool output:
```text
AssertionError: expected 'e' to be 'b' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line records status_next_line_viewed with state b

`src/test/honoursPhase3.test.tsx:409:41`
```tsx
    await waitFor(() => expect(h.track).toHaveBeenCalledWith('status_next_line_viewed', { state: letter }));
```
Tool output:
```text
AssertionError: expected "spy" to be called with arguments: [ 'status_next_line_viewed', …(1) ][90m

Received: 

[1m  1st spy call:

[22m[2m  [[22m
[2m    "status_next_line_viewed",[22m
[2m    {[22m
[32m-     "state": "b",[90m
[31m+     "state": "e",[90m
[2m    },[22m
[2m  ][22m
[39m[90m

Number of calls: [1m1[22m
[39m

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §5 Your next line records status_next_line_viewed with state d

`src/test/honoursPhase3.test.tsx:409:41`
```tsx
    await waitFor(() => expect(h.track).toHaveBeenCalledWith('status_next_line_viewed', { state: letter }));
```
Tool output:
```text
AssertionError: expected "spy" to be called with arguments: [ 'status_next_line_viewed', …(1) ][90m

Received: 

[1m  1st spy call:

[22m[2m  [[22m
[2m    "status_next_line_viewed",[22m
[2m    {[22m
[32m-     "state": "d",[90m
[31m+     "state": "e",[90m
[2m    },[22m
[2m  ][22m
[39m[90m

Number of calls: [1m1[22m
[39m

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §6 the earned moment orders status events best tier first

`src/test/honoursPhase3.test.tsx:461:106`
```tsx
    expect(statusBestFirst([status(1, 'top10'), status(2, 'top1'), status(3, 'top5')]).map((e) => e.id)).toEqual([2, 3, 1]);
```
Tool output:
```text
AssertionError: expected [ 1, 2, 3 ] to deeply equal [ 2, 3, 1 ]
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §6 the earned moment status comes before honours, best first, one at a time

`src/test/honoursPhase3.test.tsx:489:95`
```tsx
    await waitFor(() => expect(q('[data-status-earned]')?.getAttribute('data-status-earned')).toBe('1'), { timeout: 4000 });
```
Tool output:
```text
AssertionError: expected undefined to be '1' // Object.is equality

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §6 the earned moment waits while something else is open, and marks nothing seen until it shows

`src/test/honoursPhase3.test.tsx:544:63`
```tsx
    await waitFor(() => expect(q('[data-status-earned]')).not.toBeNull(), { timeout: 3000 });
```
Tool output:
```text
AssertionError: expected null not to be null

```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/honoursPhase3.test.tsx — Brief 227 §7 the Activity rows and their routes status_risk: the held tier's plate and the same destination

`src/test/honoursPhase3.test.tsx:595:94`
```tsx
    expect(q('[data-status-activity-plate] [data-status-plate]')!.getAttribute('data-kind')).toBe('bronze');
```
Tool output:
```text
AssertionError: expected 'silver' to be 'bronze' // Object.is equality
```
Proposed ruling: Restrict held tiers, markup cases and ladders to Top 1%/Top 5%; use Top 5% for the next target. Any legacy Top 10% notification case must assert omission. For removed course list marks assert absence while preserving course/club hero status.

### src/test/pf1ComposerGolf.test.tsx — PF1 composer golf rules a round beyond seven days cannot be attached

`src/test/pf1ComposerGolf.test.tsx:23:126`
```tsx
 it('a round beyond seven days cannot be attached',()=>{expect(canAttachRound(true,[{...round,play_date:'2026-10-30'}],now)).toBe(false);expect(canAttachRound(true,[{...round,play_date:'2026-10-31'}],now)).toBe(true);});
```
Tool output:
```text
AssertionError: expected true to be false // Object.is equality
```
Proposed ruling: The old seven-day rejection becomes acceptance for a personal member with any round, including an older round; keep business/no-round rejection.

### src/test/portraitReviewCards80A.test.tsx — 80A portrait review cards Thomas Holmes with PRO keeps the full row on a portrait card

`src/test/portraitReviewCards80A.test.tsx:59:68`
```tsx
    expect(member?.querySelector('.pro-inline-text')?.textContent).toBe('Thomas Holmes');
```
Tool output:
```text
AssertionError: expected undefined to be 'Thomas Holmes' // Object.is equality
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/portraitReviewCards80A.test.tsx — 80A portrait review cards landscape card: a square card with the same Rated figure

`src/test/portraitReviewCards80A.test.tsx:37:75`
```tsx
    expect(row?.lastElementChild?.classList.contains('played206-member')).toBe(true);
```
`src/test/portraitReviewCards80A.test.tsx:54:5`
```tsx
    rated(container);
```
Tool output:
```text
AssertionError: expected false to be true // Object.is equality
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/portraitReviewCards80A.test.tsx — 80A portrait review cards portrait card: the rating is the Rated figure beside the golfer

`src/test/portraitReviewCards80A.test.tsx:37:75`
```tsx
    expect(row?.lastElementChild?.classList.contains('played206-member')).toBe(true);
```
`src/test/portraitReviewCards80A.test.tsx:48:5`
```tsx
    rated(container);
```
Tool output:
```text
AssertionError: expected false to be true // Object.is equality
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/proVerification2B.test.tsx — Brief 2B mounted member names course members: verified-only labels with one batched screen read

`src/test/proVerification2B.test.tsx:112:101`
```tsx
      if (name === 'course members') expect(container.querySelectorAll('[data-card-round]').length).toBe(2);
```
Tool output:
```text
AssertionError: expected +0 to be 2 // Object.is equality
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

### src/test/railTileShapes.test.tsx — region card widens once on deferred media settlement and never on image load

`src/test/railTileShapes.test.tsx:57:60`
```tsx
  expect(v.container.querySelector('[data-card-round] b')).toHaveTextContent('70');
```
Tool output:
```text
Error: [2mexpect([22m[31mreceived[39m[2m).toHaveTextContent()[22m

[31mreceived[39m value must be a Node.
Received has type:  Null
Received has value: [31mnull[39m
```
Proposed ruling: Replace figure/data-card-round assertions with the new data-card-stat line: round gross and optional to-par, review Rated {rating}/10, or lowercase singular/plural video/photo counts. Assert the 22px face directly in the row, full name column and Part 5 CSS rather than removed figure geometry.

## File inventory

See changed-files.txt for the complete saved change list. No SQL, migration, function deploy or publishing occurred for Brief 252.

## Changes by item

1. Removed the course-name status wrappers and imports in the ten named list files. Course and club hero lines, Insights and moment remain. Part 1c is held as described above.
2. Pressable now captures one nearby external follow-up click for touch/pen after onPress, with a 500ms timeout. HonourSheet refusal uses isFetchedAfterMount. New tests exercise touch, mouse, distant/inside/expired clicks and cached failure.
3. Board username lookup reads public_profiles. Shared boardRowProfile chooses username or user id; the three board surfaces use it and retain tracking. Hero record opens a sole holder’s profile or the existing lowest-gross board deep link for joint holders; its empty state remains inert. CoursesPageHero and GolfClubView pass courseId for that destination and tracking.
4. PRO, status, Top coach and glass tags use the specified squircle radii, side padding and glint corners; material and size rules retained. The Top coach square remains 13px.
5. Played tiles now carry the face, full-name column and per-lead stat text, with the specified CSS. Figure components/markup and old figure CSS leave the tile; the exported mediaFigures helper now supplies lowercase words for the stat line.
6. Held tiers are Top 1% and Top 5%; next targets use Top 5%. Old Top 10% Activity notices are filtered. Screenshot fixtures brief248Shots and brief250Shots no longer supply the removed tier.
7. Composer reads the last 20 personal rounds once per open across courses, renders Add your round without a tagged course or seven-day gate, groups the sheet by week/month, attaches on pick and updates the course with the note. Switching off retains the picked round; a mismatched course change detaches. Older draft/edit attached rounds have a specific read fallback.

## Part 7g — remaining score-mark renderer difference

ComposerGolf uses HoleMarks. Feed roundTilePlot and Explore RoundTileMarks use HoleMarks; Explore score cards reuse ScorePostBody/roundTilePlot. However, the canonical RoundDetailSheet delegates to CardScorecardSheet, whose scorecardParts.tsx:173,402,424 still uses ScoreMark, not HoleMarks. ScoreMark has its own grade/fill/ring grammar (including its glassDoubleRings option); it was not changed here. Therefore the all-surfaces single-HoleMarks requirement is not complete. The old composer-golf-round-strip CSS remains on disk but is not used by ComposerAttachRound. No new palette was introduced. Browser/Safari/iPhone playback and these cross-surface visual colours have not been checked.

## Authorised test changes

See authorised-test-diff.md for every changed assertion with the exact before/after diff. The complete brief247 §2 replacement is the only removed test group, explicitly authorised by Part 8. reconciliation.md names its 14 removed cases and the one replacement, plus all 29 new cases. No other existing test was renamed, deleted or rewritten.

## Scoped outstanding work

- Ben’s ruling is required for the 61 protected failing checks and 14 typecheck errors. They are left unchanged.
- Part 1c deletion needs the protected import/setup and pinned-file test resolved.
- Part 7g requires replacing the canonical scorecard’s independent renderer; not complete.
- No browser comparison or phone verification was performed.
- Lint is not clean: 3,537 errors / 3,340 warnings; the total increased from the previous report. Production build passed, but the protected-test typecheck remains red.
