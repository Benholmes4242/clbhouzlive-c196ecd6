# Brief 72 — "Course record" becomes "lowest gross"

Copy only. Keys, identifiers, columns, classes, analytics names and file/component names unchanged. Out of scope left untouched: Tour Hub (`tourhub.json` moments kinds, `useEventMoments`, tournament stats), admin (`AddCourseSheet`, `eventLabels.ts`, `jobNames.ts`), and code comments.

## Tests

Suite before (Brief 70): 11,441 tests / 1,015 files. After: 11,441 / 1,015 (shards 2,753 / 2,726 / 2,861 / 3,101; 0 failed, 0 skipped). No case added, removed or renamed; JSON in this folder.

Authorised visible-word assertion edits (lines changed, test names untouched):

| File | Line | Old | New |
|---|---|---|---|
| src/test/exploreRoundTreatment.test.ts | 26 | `['a course record draws the line', { is_course_record: true }, shape([0, 0, 0]), 'line'],` | `['a lowest gross draws the line', { is_course_record: true }, shape([0, 0, 0]), 'line'],` |
| src/test/exploreCardTreatment.test.ts | 90 | `/* "NEW COURSE RECORD" IS A CLAIM ABOUT NOW. A record that has since been` | `/* "NEW LOWEST GROSS" IS A CLAIM ABOUT NOW. A record that has since been` |
| src/test/exploreHeroCard.test.tsx | 405 | `expect(callout?.querySelector('[data-explore-achievement-label="true"]')?.textContent).toBe('Course record');` | `expect(callout?.querySelector('[data-explore-achievement-label="true"]')?.textContent).toBe('Lowest gross');` |
| src/test/coursesListPhotoCards.test.tsx | 178 | `expect(view.container.textContent).toContain('COURSE RECORD');` | `expect(view.container.textContent).toContain('LOWEST GROSS');` |
| src/test/coursesListPhotoCards.test.tsx | 192 | `expect(view.container.textContent).not.toContain('COURSE RECORD');` | `expect(view.container.textContent).not.toContain('LOWEST GROSS');` |
| src/test/coursesListPhotoCards.test.tsx | 199 | `expect(screen.getAllByText('COURSE RECORD')).toHaveLength(1);` | `expect(screen.getAllByText('LOWEST GROSS')).toHaveLength(1);` |
| src/test/coursesListPhotoCards.test.tsx | 203 | `expect(other.textContent).not.toContain('COURSE RECORD');` | `expect(other.textContent).not.toContain('LOWEST GROSS');` |
| src/test/coursesListPhotoCards.test.tsx | 229 | `expect(view.container.textContent).not.toContain('COURSE RECORD');` | `expect(view.container.textContent).not.toContain('LOWEST GROSS');` |
| src/test/exploreCopy.test.ts | 47 | `expect(headline).toBe('henryd3737 took the course record from you with a 68. Your 71 had stood since June 2025.');` | `expect(headline).toBe('henryd3737 took the lowest gross from you with a 68. Your 71 had stood since June 2025.');` |
| src/test/exploreCopy.test.ts | 53 | `'henryd3737 took the course record from you with a 68.',` | `'henryd3737 took the lowest gross from you with a 68.',` |
| src/test/featuredRoundOptionB.test.tsx | 74 | `expect(v.container.querySelector('[data-featured-kicker]')?.textContent).toBe('Featured · Course record');` | `expect(v.container.querySelector('[data-featured-kicker]')?.textContent).toBe('Featured · Lowest gross');` |
| src/test/featuredRoundOptionB.test.tsx | 92 | `expect(v.container.querySelector('[data-featured-kicker]')?.textContent).toBe('Round of the week · Course record');` | `expect(v.container.querySelector('[data-featured-kicker]')?.textContent).toBe('Round of the week · Lowest gross');` |
| src/test/cs1CourseLately.test.tsx | 195 | `expect(screen.getByText('Course record')).toBeTruthy();` | `expect(screen.getByText('Lowest gross')).toBeTruthy();` |
| src/test/courseHeroesMatch.test.tsx | 76 | `expect(Boolean(screen.queryByText('Course record'))).toBe(record);` | `expect(Boolean(screen.queryByText('Lowest gross'))).toBe(record);` |
| src/test/courseHeroesMatch.test.tsx | 80 | `const label = screen.getByText('Course record'); const score = screen.getByText('65');` | `const label = screen.getByText('Lowest gross'); const score = screen.getByText('65');` |
| src/test/rc3Wording.test.tsx | 35 | `expect(legendCategoryLabel[category]).toBe("Women's course record");` | `expect(legendCategoryLabel[category]).toBe("Women's lowest gross");` |
| src/test/rc3Wording.test.tsx | 39 | `expect(container.textContent).toContain("Women's course record");` | `expect(container.textContent).toContain("Women's lowest gross");` |
| src/test/rc3Wording.test.tsx | 43 | `expect(container.textContent).toContain('New course record');` | `expect(container.textContent).toContain('New lowest gross');` |
| src/test/rc3Wording.test.tsx | 47 | `expect(container.textContent).toContain('New net course record');` | `expect(container.textContent).toContain('New lowest net');` |
| src/test/rc3Wording.test.tsx | 50 | `expect(insightFor({ is_course_record: true } as never, (_key, opts) => String(opts?.defaultValue ?? ''))?.text).toBe('A new course record here');` | `expect(insightFor({ is_course_record: true } as never, (_key, opts) => String(opts?.defaultValue ?? ''))?.text).toBe('A new lowest gross here');` |
| src/test/rc3Wording.test.tsx | 54 | `expect(result?.chaseLine).toBe("The course record is 3 shy of Ann's predicted 70");` | `expect(result?.chaseLine).toBe("The lowest gross is 3 shy of Ann's predicted 70");` |
| src/test/rc3Wording.test.tsx | 57 | `['amateur.stream.kicker.courseRecord', 'Course record'],` | `['amateur.stream.kicker.courseRecord', 'Lowest gross'],` |
| src/test/rc3Wording.test.tsx | 58 | `['amateur.stream.list.eventRecord', 'New course record'],` | `['amateur.stream.list.eventRecord', 'New lowest gross'],` |
| src/test/rc3Wording.test.tsx | 59 | `['courseDetail.featured.courseRecord', 'Course record'],` | `['courseDetail.featured.courseRecord', 'Lowest gross'],` |
| src/test/rc3Wording.test.tsx | 60 | `['courseDetail.featured.courseRecordJoint', 'Joint course record'],` | `['courseDetail.featured.courseRecordJoint', 'Joint lowest gross'],` |
| src/test/rc3Wording.test.tsx | 61 | `['discover.golfThisWeek.moment.label.courseRecord', 'Course record'],` | `['discover.golfThisWeek.moment.label.courseRecord', 'Lowest gross'],` |
| src/test/rc3Wording.test.tsx | 67 | `[false, null, null, 'Ann took the course record with a 68.'],` | `[false, null, null, 'Ann took the lowest gross with a 68.'],` |
| src/test/rc3Wording.test.tsx | 68 | `[false, -4, null, 'Ann took the course record with a 68, four under par.'],` | `[false, -4, null, 'Ann took the lowest gross with a 68, four under par.'],` |
| src/test/rc3Wording.test.tsx | 69 | `[false, -4, 71, 'Ann took the course record with a 68, four under par. Your best here is 71.'],` | `[false, -4, 71, 'Ann took the lowest gross with a 68, four under par. Your best here is 71.'],` |
| src/test/rc3Wording.test.tsx | 70 | `[true, null, null, 'You took the course record with a 68.'],` | `[true, null, null, 'You took the lowest gross with a 68.'],` |
| src/test/rc3Wording.test.tsx | 71 | `[true, -4, null, 'You took the course record with a 68, four under par.'],` | `[true, -4, null, 'You took the lowest gross with a 68, four under par.'],` |
| src/test/rc3Wording.test.tsx | 76 | `expect(headlineFor({ kind: 'round', subject: {}, who: { display_name: 'Ann' }, facts: { gross: 68 }, consequence: { kind: 'record_lost' } } as never, t, 'en', { viewerBest: 71 })).toBe('Ann took the course record from you with a 68. Your best here is 71.');` | `expect(headlineFor({ kind: 'round', subject: {}, who: { display_name: 'Ann' }, facts: { gross: 68 }, consequence: { kind: 'record_lost' } } as never, t, 'en', { viewerBest: 71 })).toBe('Ann took the lowest gross from you with a 68. Your best here is 71.');` |
| src/test/courseListCardV2.test.tsx | 23 | `['lowest', '63', 'course record'], ['longest', '6,400', 'yards'], ['chase', '4', 'open crowns'],` | `['lowest', '63', 'lowest gross'], ['longest', '6,400', 'yards'], ['chase', '4', 'open crowns'],` |
| src/test/likesSheetTiers.test.tsx | 69 | `expect(screen.getByText('Course record \u00B7 69')).toBeTruthy();` | `expect(screen.getByText('Lowest gross \u00B7 69')).toBeTruthy();` |
| src/test/pushTitleLength.test.ts | 43 | `expect(P.legendLost(PERSON, '', '').body).toBe('Someone took your course record.');` | `expect(P.legendLost(PERSON, '', '').body).toBe('Someone took your lowest gross.');` |
| src/test/rc2Wording.test.tsx | 14 | `expect(courseHeadline(t, { event: 'record', lowGross: 68, lowBy: 'Ann' } as never)).toBe('Course record — Ann shot 68 here.');` | `expect(courseHeadline(t, { event: 'record', lowGross: 68, lowBy: 'Ann' } as never)).toBe('Lowest gross — Ann shot 68 here.');` |
| src/test/rc2Wording.test.tsx | 17 | `expect(courseHeadline(t, { event: 'record', lowGross: 68, lowBy: null } as never)).toBe('Course record — 68.');` | `expect(courseHeadline(t, { event: 'record', lowGross: 68, lowBy: null } as never)).toBe('Lowest gross — 68.');` |
| src/test/rc2Wording.test.tsx | 21 | `expect(screen.getByText('Course record')).toBeTruthy();` | `expect(screen.getByText('Lowest gross')).toBeTruthy();` |
| src/test/rc2Wording.test.tsx | 25 | `expect(a.shelf.recordReason.courseRecordHolder).toBe('Course record');` | `expect(a.shelf.recordReason.courseRecordHolder).toBe('Lowest gross');` |
| src/test/rc2Wording.test.tsx | 26 | `expect(a.stream.callout.courseRecord).toBe('Course record');` | `expect(a.stream.callout.courseRecord).toBe('Lowest gross');` |
| src/test/whatsBeenPlayedHero.test.tsx | 27 | `expect(row.querySelector('.course-list-record-label')?.textContent).toBe('COURSE RECORD');` | `expect(row.querySelector('.course-list-record-label')?.textContent).toBe('LOWEST GROSS');` |
| src/test/exploreNetChips.test.tsx | 141 | `expect(subline?.textContent).toBe('2 shots better than the previous course record');` | `expect(subline?.textContent).toBe('2 shots better than the previous lowest gross');` |
| src/test/exploreNetChips.test.tsx | 174 | `expect(record.querySelector('[data-explore-achievement-subline="true"]')?.textContent).toBe('2 shots better than the previous course record');` | `expect(record.querySelector('[data-explore-achievement-subline="true"]')?.textContent).toBe('2 shots better than the previous lowest gross');` |
| src/test/exploreNetChips.test.tsx | 180 | `expect(singular.querySelector('[data-explore-achievement-subline="true"]')?.textContent).toBe('1 shot better than the previous course record');` | `expect(singular.querySelector('[data-explore-achievement-subline="true"]')?.textContent).toBe('1 shot better than the previous lowest gross');` |
| src/test/exploreNetChips.test.tsx | 199 | `expect(container.querySelector('[data-explore-achievement-label="true"]')?.textContent).toBe('Net course record');` | `expect(container.querySelector('[data-explore-achievement-label="true"]')?.textContent).toBe('Lowest net');` |
| src/test/exploreNetChips.test.tsx | 211 | `{ consequence: { kind: 'record_taken' }, tag: 'NEW', label: 'Course record' },` | `{ consequence: { kind: 'record_taken' }, tag: 'NEW', label: 'Lowest gross' },` |
| src/test/exploreNetChips.test.tsx | 212 | `{ facts: { net_record: true }, tag: 'NEW', label: 'Net course record' },` | `{ facts: { net_record: true }, tag: 'NEW', label: 'Lowest net' },` |

## STOP — en-XA regeneration (awaiting ruling)

Running `node scripts/i18n-pseudo.cjs` rewrote 5 en-XA files (auth, common, composer, courses, messaging; ~1,700 lines), pseudo-localising many strings that were previously plain English, and broke an unrelated test:

`src/test/reviewStepOne.test.tsx:194:39` — `AssertionError: expected '[~~ƒřőɱ {{count}} ɱéɱƀéř~~]' to be 'from {{count}} member'` (test asserts en-XA `review.wizard.stepOne.fromMembers_one` is plain English).

The regeneration was reverted; en-XA is unchanged and still carries the old wording. Ben to rule: regenerate and update that test, or leave en-XA as is. Shard 2 count above is from the run after revert.

## Strings changed


### en

| File | Key / line | Old | New |
|---|---|---|---|
| courses.json | amateur.shelf.holdsCourseRecord | Holds the course record | Holds the lowest gross |
| courses.json | amateur.shelf.holdsCourseRecords_one | Holds a course record | Holds the lowest gross at one course |
| courses.json | amateur.shelf.holdsCourseRecords_other | Holds {{count}} course records | Holds the lowest gross at {{count}} courses |
| courses.json | amateur.shelf.recordReason.courseRecordHolder | Course record | Lowest gross |
| courses.json | amateur.shelf.recordReason.womensCourseRecordHolder | Women's course record | Women's lowest gross |
| courses.json | amateur.stream.callout.courseRecord | Course record | Lowest gross |
| courses.json | amateur.stream.callout.netCourseRecord | Net course record | Lowest net |
| courses.json | amateur.stream.callout.netRecord | New net course record | New lowest net |
| courses.json | amateur.stream.callout.record | New course record | New lowest gross |
| courses.json | amateur.stream.callout.recordMargin_one | {{count}} shot better than the previous course record | {{count}} shot better than the previous lowest gross |
| courses.json | amateur.stream.callout.recordMargin_other | {{count}} shots better than the previous course record | {{count}} shots better than the previous lowest gross |
| courses.json | amateur.stream.headline.recordLost | {{player}} took the course record from you with a {{gross}}. | {{player}} took the lowest gross from you with a {{gross}}. |
| courses.json | amateur.stream.headline.recordLostBest | {{player}} took the course record from you with a {{gross}}. Your best here is {{best}}. | {{player}} took the lowest gross from you with a {{gross}}. Your best here is {{best}}. |
| courses.json | amateur.stream.headline.recordLostGap | Took the course record from you with a {{gross}}. Your best is {{delta}} behind. | Took the lowest gross from you with a {{gross}}. Your best is {{delta}} behind. |
| courses.json | amateur.stream.headline.recordLostSince | {{player}} took the course record from you with a {{gross}}. Your {{best}} had stood since {{month}}. | {{player}} took the lowest gross from you with a {{gross}}. Your {{best}} had stood since {{month}}. |
| courses.json | amateur.stream.headline.recordOwn | You took the course record with a {{gross}}. | You took the lowest gross with a {{gross}}. |
| courses.json | amateur.stream.headline.recordOwnToPar | You took the course record with a {{gross}}, {{topar}}. | You took the lowest gross with a {{gross}}, {{topar}}. |
| courses.json | amateur.stream.headline.recordTaken | {{player}} took the course record with a {{gross}}. | {{player}} took the lowest gross with a {{gross}}. |
| courses.json | amateur.stream.headline.recordTakenBest | {{player}} took the course record with a {{gross}}, {{topar}}. Your best here is {{best}}. | {{player}} took the lowest gross with a {{gross}}, {{topar}}. Your best here is {{best}}. |
| courses.json | amateur.stream.headline.recordTakenToPar | {{player}} took the course record with a {{gross}}, {{topar}}. | {{player}} took the lowest gross with a {{gross}}, {{topar}}. |
| courses.json | amateur.stream.kicker.courseRecord | Course record | Lowest gross |
| courses.json | amateur.stream.list.eventRecord | New course record | New lowest gross |
| courses.json | courseDetail.youTab.grabs.grossHeld | Gross record — {{value}} | Lowest gross — {{value}} |
| courses.json | courseDetail.youTab.grabs.held | {{name}} holds the course record here with {{value}}. | {{name}} holds the lowest gross here with {{value}}. |
| courses.json | courseDetail.youTab.grabs.notPlayed | No course record here yet. It is there for the taking. | No lowest gross here yet. It is there for the taking. |
| courses.json | courseDetail.youTab.grabs.played | No course record here yet. Your {{score}} would take it. | No lowest gross here yet. Your {{score}} would take it. |
| courses.json | courseDetail.youTab.grabs.yours | You hold the course record here with {{value}}. | You hold the lowest gross here with {{value}}. |
| courses.json | courseDetail.youTab.grabs.heldJointTwo | {{first}} and {{second}} jointly hold the course record here with {{value}}. | {{first}} and {{second}} jointly hold the lowest gross here with {{value}}. |
| courses.json | courseDetail.youTab.grabs.heldJointMany | {{first}} and {{count}} others jointly hold the course record here with {{value}}. | {{first}} and {{count}} others jointly hold the lowest gross here with {{value}}. |
| courses.json | courseDetail.youTab.grabs.yoursJointTwo | You and {{other}} jointly hold the course record here with {{value}}. | You and {{other}} jointly hold the lowest gross here with {{value}}. |
| courses.json | courseDetail.youTab.grabs.yoursJointMany | You and {{count}} others jointly hold the course record here with {{value}}. | You and {{count}} others jointly hold the lowest gross here with {{value}}. |
| courses.json | courseDetail.youTab.projection.recordMark | Record {{gross}} | Lowest gross {{gross}} |
| courses.json | courseDetail.youTab.projection.rangeRecordAbove | Your range here is <b>{{low}} to {{high}}</b>. The record is <b>{{record}}</b>, so on your ordinary golf <b>you would hold it</b>. | Your range here is <b>{{low}} to {{high}}</b>. The lowest gross is <b>{{record}}</b>, so on your ordinary golf <b>you would hold it</b>. |
| courses.json | courseDetail.youTab.projection.rangeRecordInside | Your range here is <b>{{low}} to {{high}}</b>. The record is <b>{{record}}</b>, so <b>it is yours on a good day</b>. | Your range here is <b>{{low}} to {{high}}</b>. The lowest gross is <b>{{record}}</b>, so <b>it is yours on a good day</b>. |
| courses.json | courseDetail.youTab.projection.rangeRecordBelow | Your range here is <b>{{low}} to {{high}}</b>. The record is <b>{{record}}</b>, so <b>it would take better than your best here</b>. | Your range here is <b>{{low}} to {{high}}</b>. The lowest gross is <b>{{record}}</b>, so <b>it would take better than your best here</b>. |
| courses.json | courseDetail.youTab.projection.rangeWithRecord | Your range here is {{low}} to {{high}}. The record is {{record}} — you have played to that standard {{count}} times in your last {{sample}} rounds. | Your range here is {{low}} to {{high}}. The lowest gross is {{record}} — you have played to that standard {{count}} times in your last {{sample}} rounds. |
| courses.json | courseDetail.youTab.projection.rangeWithRecordUnbeaten | Your range here is {{low}} to {{high}}. The record is {{record}}, {{gap}} under your typical round. | Your range here is {{low}} to {{high}}. The lowest gross is {{record}}, {{gap}} under your typical round. |
| courses.json | courseDetail.youTab.projection.handicapOnlyRecord | The record here is {{record}}. Play to your handicap and you take it. | The lowest gross here is {{record}}. Play to your handicap and you take it. |
| courses.json | courseDetail.youTab.projection.handicapOnlyRecordAbove | The record here is {{record}}, {{gap}} under a round played to your handicap. | The lowest gross here is {{record}}, {{gap}} under a round played to your handicap. |
| courses.json | courseDetail.featured.courseRecord | Course record | Lowest gross |
| courses.json | courseDetail.featured.courseRecordJoint | Joint course record | Joint lowest gross |
| courses.json | discover.feat.kind.crown | Course record | Lowest gross |
| courses.json | discover.friendsRail.insight.record | A new course record here | A new lowest gross here |
| courses.json | discover.golfThisWeek.moment.label.courseRecord | Course record | Lowest gross |
| courses.json | discover.row.crownCourseRecord | New course record | New lowest gross |
| courses.json | discover.wire.action.crownRecord | New course record | New lowest gross |
| courses.json | statBrowse.sample.record | record {{score}} | lowest gross {{score}} |
| handicap.json | career.recordsKicker | Course records | Lowest gross scores |
| handicap.json | career.recordsDefinition | A record is won where someone else has played the course too. The rest are held because nobody has been there yet. | A lowest gross is won where someone else has played the course too. The rest are held because nobody has been there yet. |
| handicap.json | career.recordsNoFieldData | Course records held. How many were won against a field is not measured yet. | Lowest gross scores held. How many were won against a field is not measured yet. |
| handicap.json | whsConnect.intro.promises.leaderboards.line | Course records, crowns and champions. | Lowest gross scores, crowns and champions. |
| common.json | connectGhost.about.sub | Connect your handicap to see your scoring average at this course against members, your friends and the course record. | Connect your handicap to see your scoring average at this course against members, your friends and the lowest gross. |
| common.json | comments.standingRecord | Course record · {{value}} | Lowest gross · {{value}} |
| echo.json | chat.sources.course | Course records | Lowest gross scores |

### de

| File | Key / line | Old | New |
|---|---|---|---|
| courses.json | amateur.shelf.holdsCourseRecord | Hält den Platzrekord | Hält das niedrigste Brutto |
| courses.json | amateur.shelf.holdsCourseRecords_one | Hält einen Platzrekord | Hält das niedrigste Brutto auf einem Platz |
| courses.json | amateur.shelf.holdsCourseRecords_other | Hält {{count}} Platzrekorde | Hält das niedrigste Brutto auf {{count}} Plätzen |
| courses.json | amateur.shelf.recordReason.courseRecordHolder | Platzrekordhalter | Niedrigstes Brutto |
| courses.json | amateur.shelf.recordReason.womensCourseRecordHolder | Halterin des Platzrekords | Niedrigstes Brutto (Damen) |
| courses.json | amateur.stream.callout.courseRecord | Platzrekord | Niedrigstes Brutto |
| courses.json | amateur.stream.callout.netCourseRecord | Netto-Platzrekord | Niedrigstes Netto |
| courses.json | amateur.stream.callout.record | Platzrekord | Niedrigstes Brutto |
| courses.json | amateur.stream.callout.recordMargin_one | {{count}} Schlag besser als der vorherige Platzrekord | {{count}} Schlag besser als das vorherige niedrigste Brutto |
| courses.json | amateur.stream.callout.recordMargin_other | {{count}} Schläge besser als der vorherige Platzrekord | {{count}} Schläge besser als das vorherige niedrigste Brutto |
| courses.json | amateur.stream.headline.recordLost | {{player}} holte deinen Platzrekord mit {{gross}}. | {{player}} holte dein niedrigstes Brutto mit {{gross}}. |
| courses.json | amateur.stream.headline.recordLostBest | {{player}} holte deinen Platzrekord mit {{gross}}. Deine Bestleistung hier ist {{best}}. | {{player}} holte dein niedrigstes Brutto mit {{gross}}. Deine Bestleistung hier ist {{best}}. |
| courses.json | amateur.stream.headline.recordLostGap | Deinen Platzrekord mit {{gross}} übernommen. Deine Bestleistung liegt {{delta}} dahinter. | Dein niedrigstes Brutto mit {{gross}} übernommen. Deine Bestleistung liegt {{delta}} dahinter. |
| courses.json | amateur.stream.headline.recordLostSince | {{player}} holte deinen Platzrekord mit {{gross}}. Deine {{best}} stand seit {{month}}. | {{player}} holte dein niedrigstes Brutto mit {{gross}}. Deine {{best}} stand seit {{month}}. |
| courses.json | amateur.stream.headline.recordOwn | Du hast den Platzrekord mit {{gross}} geholt. | Du hast das niedrigste Brutto mit {{gross}} geholt. |
| courses.json | amateur.stream.headline.recordOwnToPar | Du hast den Platzrekord mit {{gross}} geholt, {{topar}}. | Du hast das niedrigste Brutto mit {{gross}} geholt, {{topar}}. |
| courses.json | amateur.stream.headline.recordTaken | {{player}} holte den Platzrekord mit {{gross}}. | {{player}} holte das niedrigste Brutto mit {{gross}}. |
| courses.json | amateur.stream.headline.recordTakenBest | {{player}} holte den Platzrekord mit {{gross}}, {{topar}}. Deine Bestleistung hier ist {{best}}. | {{player}} holte das niedrigste Brutto mit {{gross}}, {{topar}}. Deine Bestleistung hier ist {{best}}. |
| courses.json | amateur.stream.headline.recordTakenToPar | {{player}} holte den Platzrekord mit {{gross}}, {{topar}}. | {{player}} holte das niedrigste Brutto mit {{gross}}, {{topar}}. |
| courses.json | amateur.stream.kicker.courseRecord | Platzrekord | Niedrigstes Brutto |
| courses.json | amateur.stream.list.eventRecord | Neuer Platzrekord | Neues niedrigstes Brutto |
| courses.json | discover.feat.kind.crown | Platzrekord | Niedrigstes Brutto |
| courses.json | discover.golfThisWeek.moment.label.courseRecord | PLATZREKORD | NIEDRIGSTES BRUTTO |
| handicap.json | career.recordsKicker | PLATZREKORDE | NIEDRIGSTE BRUTTOSCORES |
| handicap.json | career.recordsNoFieldData | Gehaltene Platzrekorde. Wie viele gegen ein Feld gewonnen wurden, ist noch nicht gemessen. | Gehaltene niedrigste Bruttoscores. Wie viele gegen ein Feld gewonnen wurden, ist noch nicht gemessen. |
| courses.json | amateur.stream.callout.netRecord | New net course record | Neues niedrigstes Netto |
| courses.json | discover.friendsRail.insight.record | A new course record here | Ein neues niedrigstes Brutto hier |
| handicap.json | whsConnect.intro.promises.leaderboards.line | Course records, crowns and champions. | Niedrigste Bruttoscores, Kronen und Champions. |

### es

| File | Key / line | Old | New |
|---|---|---|---|
| courses.json | amateur.shelf.holdsCourseRecord | Tiene el récord del campo | Tiene el resultado bruto más bajo |
| courses.json | amateur.shelf.holdsCourseRecords_one | Tiene un récord del campo | Tiene el resultado bruto más bajo en un campo |
| courses.json | amateur.shelf.holdsCourseRecords_other | Tiene {{count}} récords del campo | Tiene el resultado bruto más bajo en {{count}} campos |
| courses.json | amateur.shelf.recordReason.courseRecordHolder | Titular del récord del campo | Resultado bruto más bajo |
| courses.json | amateur.shelf.recordReason.womensCourseRecordHolder | Titular del récord femenino | Resultado bruto más bajo femenino |
| courses.json | amateur.stream.callout.courseRecord | Récord del campo | Resultado bruto más bajo |
| courses.json | amateur.stream.callout.netCourseRecord | Récord neto del campo | Resultado neto más bajo |
| courses.json | amateur.stream.callout.netRecord | New net course récord | Nuevo resultado neto más bajo |
| courses.json | amateur.stream.callout.record | Récord del campo | Resultado bruto más bajo |
| courses.json | amateur.stream.callout.recordMargin_one | {{count}} golpe mejor que el récord anterior del campo | {{count}} golpe mejor que el resultado bruto más bajo anterior |
| courses.json | amateur.stream.callout.recordMargin_other | {{count}} golpes mejor que el récord anterior del campo | {{count}} golpes mejor que el resultado bruto más bajo anterior |
| courses.json | amateur.stream.headline.recordLost | {{player}} te quitó el récord del campo con {{gross}}. | {{player}} te quitó el resultado bruto más bajo con {{gross}}. |
| courses.json | amateur.stream.headline.recordLostBest | {{player}} te quitó el récord del campo con {{gross}}. Tu mejor vuelta aquí es {{best}}. | {{player}} te quitó el resultado bruto más bajo con {{gross}}. Tu mejor vuelta aquí es {{best}}. |
| courses.json | amateur.stream.headline.recordLostGap | Te quitó el récord del campo con {{gross}}. Tu mejor vuelta queda a {{delta}}. | Te quitó el resultado bruto más bajo con {{gross}}. Tu mejor vuelta queda a {{delta}}. |
| courses.json | amateur.stream.headline.recordLostSince | {{player}} te quitó el récord del campo con {{gross}}. Tu {{best}} se mantenía desde {{month}}. | {{player}} te quitó el resultado bruto más bajo con {{gross}}. Tu {{best}} se mantenía desde {{month}}. |
| courses.json | amateur.stream.headline.recordOwn | Batiste el récord del campo con {{gross}}. | Lograste el resultado bruto más bajo con {{gross}}. |
| courses.json | amateur.stream.headline.recordOwnToPar | Batiste el récord del campo con {{gross}}, {{topar}}. | Lograste el resultado bruto más bajo con {{gross}}, {{topar}}. |
| courses.json | amateur.stream.headline.recordTaken | {{player}} batió el récord del campo con {{gross}}. | {{player}} logró el resultado bruto más bajo con {{gross}}. |
| courses.json | amateur.stream.headline.recordTakenBest | {{player}} batió el récord del campo con {{gross}}, {{topar}}. Tu mejor vuelta aquí es {{best}}. | {{player}} logró el resultado bruto más bajo con {{gross}}, {{topar}}. Tu mejor vuelta aquí es {{best}}. |
| courses.json | amateur.stream.headline.recordTakenToPar | {{player}} batió el récord del campo con {{gross}}, {{topar}}. | {{player}} logró el resultado bruto más bajo con {{gross}}, {{topar}}. |
| courses.json | amateur.stream.kicker.courseRecord | Récord del campo | Resultado bruto más bajo |
| courses.json | amateur.stream.list.eventRecord | Nuevo récord del campo | Nuevo resultado bruto más bajo |
| courses.json | discover.feat.kind.crown | Récord del campo | Resultado bruto más bajo |
| courses.json | discover.golfThisWeek.moment.label.courseRecord | RÉCORD DEL CAMPO | RESULTADO BRUTO MÁS BAJO |
| handicap.json | career.recordsNoFieldData | Récords de campo en tu poder. Cuántos se ganaron ante rivales aún no se mide. | Resultados brutos más bajos en tu poder. Cuántos se ganaron ante rivales aún no se mide. |
| courses.json | discover.friendsRail.insight.record | A new course record here | Un nuevo resultado bruto más bajo aquí |
| handicap.json | whsConnect.intro.promises.leaderboards.line | Course records, crowns and champions. | Resultados brutos más bajos, coronas y campeones. |

### ja

| File | Key / line | Old | New |
|---|---|---|---|
| courses.json | amateur.shelf.holdsCourseRecord | コースレコード保持者 | 最少グロス保持者 |
| courses.json | amateur.shelf.holdsCourseRecords_one | コースレコードを1件保持 | 最少グロスを1件保持 |
| courses.json | amateur.shelf.holdsCourseRecords_other | コースレコードを{{count}}件保持 | 最少グロスを{{count}}件保持 |
| courses.json | amateur.shelf.recordReason.courseRecordHolder | コースレコード保持者 | 最少グロス保持者 |
| courses.json | amateur.shelf.recordReason.womensCourseRecordHolder | 女子コースレコード保持者 | 女子最少グロス保持者 |
| courses.json | amateur.stream.callout.courseRecord | コースレコード | 最少グロス |
| courses.json | amateur.stream.callout.netCourseRecord | ネットコースレコード | 最少ネット |
| courses.json | amateur.stream.callout.record | コースレコード | 最少グロス |
| courses.json | amateur.stream.callout.recordMargin_one | 以前のコースレコードを{{count}}打更新 | 以前の最少グロスを{{count}}打更新 |
| courses.json | amateur.stream.callout.recordMargin_other | 以前のコースレコードを{{count}}打更新 | 以前の最少グロスを{{count}}打更新 |
| courses.json | amateur.stream.headline.recordLost | {{player}}が{{gross}}であなたのコースレコードを更新。 | {{player}}が{{gross}}であなたの最少グロスを更新。 |
| courses.json | amateur.stream.headline.recordLostBest | {{player}}が{{gross}}であなたのコースレコードを更新。ここでのあなたのベストは{{best}}です。 | {{player}}が{{gross}}であなたの最少グロスを更新。ここでのあなたのベストは{{best}}です。 |
| courses.json | amateur.stream.headline.recordLostGap | {{gross}}であなたのコースレコードを更新。あなたのベストは{{delta}}差。 | {{gross}}であなたの最少グロスを更新。あなたのベストは{{delta}}差。 |
| courses.json | amateur.stream.headline.recordLostSince | {{player}}が{{gross}}であなたのコースレコードを更新。あなたの{{best}}は{{month}}から守られていました。 | {{player}}が{{gross}}であなたの最少グロスを更新。あなたの{{best}}は{{month}}から守られていました。 |
| courses.json | amateur.stream.headline.recordOwn | あなたが{{gross}}でコースレコードを樹立。 | あなたが{{gross}}で最少グロスを樹立。 |
| courses.json | amateur.stream.headline.recordOwnToPar | あなたが{{gross}}（{{topar}}）でコースレコードを樹立。 | あなたが{{gross}}（{{topar}}）で最少グロスを樹立。 |
| courses.json | amateur.stream.headline.recordTaken | {{player}}が{{gross}}でコースレコードを樹立。 | {{player}}が{{gross}}で最少グロスを樹立。 |
| courses.json | amateur.stream.headline.recordTakenBest | {{player}}が{{gross}}（{{topar}}）でコースレコードを樹立。ここでのあなたのベストは{{best}}です。 | {{player}}が{{gross}}（{{topar}}）で最少グロスを樹立。ここでのあなたのベストは{{best}}です。 |
| courses.json | amateur.stream.headline.recordTakenToPar | {{player}}が{{gross}}（{{topar}}）でコースレコードを樹立。 | {{player}}が{{gross}}（{{topar}}）で最少グロスを樹立。 |
| courses.json | amateur.stream.kicker.courseRecord | コースレコード | 最少グロス |
| courses.json | amateur.stream.list.eventRecord | コースレコード更新 | 最少グロス更新 |
| courses.json | discover.feat.kind.crown | コースレコード | 最少グロス |
| courses.json | discover.golfThisWeek.moment.label.courseRecord | コースレコード | 最少グロス |
| courses.json | amateur.stream.callout.netRecord | New net course record | 最少ネット更新 |
| courses.json | discover.friendsRail.insight.record | A new course record here | ここで最少グロス更新 |
| handicap.json | whsConnect.intro.promises.leaderboards.line | Course records, crowns and champions. | 最少グロス、クラウン、チャンピオン。 |
| handicap.json | career.recordsKicker | COURSE RECORDS | 最少グロス |
| handicap.json | career.recordsNoFieldData | Course records held. How many were won against a field is not measured yet. | 保持している最少グロス。フィールド相手に獲得した数はまだ計測されていません。 |

### ko

| File | Key / line | Old | New |
|---|---|---|---|
| courses.json | amateur.shelf.holdsCourseRecord | 코스 레코드 보유 | 최저 그로스 보유 |
| courses.json | amateur.shelf.holdsCourseRecords_one | 코스 레코드 1개 보유 | 최저 그로스 1개 보유 |
| courses.json | amateur.shelf.holdsCourseRecords_other | 코스 레코드 {{count}}개 보유 | 최저 그로스 {{count}}개 보유 |
| courses.json | amateur.shelf.recordReason.courseRecordHolder | 코스 레코드 보유자 | 최저 그로스 보유자 |
| courses.json | amateur.shelf.recordReason.womensCourseRecordHolder | 여자 코스 레코드 보유자 | 여자 최저 그로스 보유자 |
| courses.json | amateur.stream.callout.courseRecord | 코스 레코드 | 최저 그로스 |
| courses.json | amateur.stream.callout.netCourseRecord | 네트 코스 레코드 | 최저 네트 |
| courses.json | amateur.stream.callout.record | 코스 레코드 | 최저 그로스 |
| courses.json | amateur.stream.callout.recordMargin_one | 이전 코스 레코드보다 {{count}}타 향상 | 이전 최저 그로스보다 {{count}}타 향상 |
| courses.json | amateur.stream.callout.recordMargin_other | 이전 코스 레코드보다 {{count}}타 향상 | 이전 최저 그로스보다 {{count}}타 향상 |
| courses.json | amateur.stream.headline.recordLost | {{player}}이(가) {{gross}}타로 당신의 코스 레코드를 가져갔습니다. | {{player}}이(가) {{gross}}타로 당신의 최저 그로스를 가져갔습니다. |
| courses.json | amateur.stream.headline.recordLostBest | {{player}}이(가) {{gross}}타로 당신의 코스 레코드를 가져갔습니다. 이곳에서 당신의 최고 기록은 {{best}}타입니다. | {{player}}이(가) {{gross}}타로 당신의 최저 그로스를 가져갔습니다. 이곳에서 당신의 최고 기록은 {{best}}타입니다. |
| courses.json | amateur.stream.headline.recordLostGap | {{gross}}타로 당신의 코스 레코드를 가져갔습니다. 당신의 최고 기록은 {{delta}}타 뒤입니다. | {{gross}}타로 당신의 최저 그로스를 가져갔습니다. 당신의 최고 기록은 {{delta}}타 뒤입니다. |
| courses.json | amateur.stream.headline.recordLostSince | {{player}}이(가) {{gross}}타로 당신의 코스 레코드를 가져갔습니다. 당신의 {{best}}타는 {{month}}부터 유지되고 있었습니다. | {{player}}이(가) {{gross}}타로 당신의 최저 그로스를 가져갔습니다. 당신의 {{best}}타는 {{month}}부터 유지되고 있었습니다. |
| courses.json | amateur.stream.headline.recordOwn | 당신이 {{gross}}타로 코스 레코드를 세웠습니다. | 당신이 {{gross}}타로 최저 그로스를 세웠습니다. |
| courses.json | amateur.stream.headline.recordOwnToPar | 당신이 {{gross}}타({{topar}})로 코스 레코드를 세웠습니다. | 당신이 {{gross}}타({{topar}})로 최저 그로스를 세웠습니다. |
| courses.json | amateur.stream.headline.recordTaken | {{player}}이(가) {{gross}}타로 코스 레코드를 세웠습니다. | {{player}}이(가) {{gross}}타로 최저 그로스를 세웠습니다. |
| courses.json | amateur.stream.headline.recordTakenBest | {{player}}이(가) {{gross}}타({{topar}})로 코스 레코드를 세웠습니다. 이곳에서 당신의 최고 기록은 {{best}}타입니다. | {{player}}이(가) {{gross}}타({{topar}})로 최저 그로스를 세웠습니다. 이곳에서 당신의 최고 기록은 {{best}}타입니다. |
| courses.json | amateur.stream.headline.recordTakenToPar | {{player}}이(가) {{gross}}타({{topar}})로 코스 레코드를 세웠습니다. | {{player}}이(가) {{gross}}타({{topar}})로 최저 그로스를 세웠습니다. |
| courses.json | amateur.stream.kicker.courseRecord | 코스 레코드 | 최저 그로스 |
| courses.json | amateur.stream.list.eventRecord | 코스 레코드 경신 | 최저 그로스 경신 |
| courses.json | discover.feat.kind.crown | 코스 레코드 | 최저 그로스 |
| courses.json | discover.golfThisWeek.moment.label.courseRecord | 코스 레코드 | 최저 그로스 |
| courses.json | amateur.stream.callout.netRecord | New net course record | 새 최저 네트 |
| courses.json | discover.friendsRail.insight.record | A new course record here | 이곳의 새 최저 그로스 |
| handicap.json | whsConnect.intro.promises.leaderboards.line | Course records, crowns and champions. | 최저 그로스, 크라운, 챔피언. |
| handicap.json | career.recordsKicker | COURSE RECORDS | 최저 그로스 |
| handicap.json | career.recordsNoFieldData | Course records held. How many were won against a field is not measured yet. | 보유 중인 최저 그로스. 필드를 상대로 얻은 수는 아직 측정되지 않았습니다. |

### code

| File | Key / line | Old | New |
|---|---|---|---|
| src/pages/public/JoinLandingPage.tsx | 53 | ['Records to chase', 'Course records, leaderboards and the Top 100, against the golfers you play with.'], | ['Records to chase', 'Lowest gross scores, leaderboards and the Top 100, against the golfers you play with.'], |
| supabase/functions/gam-notifications-dispatcher/index.ts | 261 | lowest_gross_women_all_time: "Women's course record", | lowest_gross_women_all_time: "Women's lowest gross", |
| supabase/functions/gam-notifications-dispatcher/index.ts | 263 | const legendLabel = (c?: string) => (c && LEGEND_LABELS[c]) \|\| "course record"; | const legendLabel = (c?: string) => (c && LEGEND_LABELS[c]) \|\| "lowest gross"; |
| src/pages/gate/home/HomeSections.tsx | 25 | { t: 'See how you compare', p: 'Against your friends, the course record and how the course really plays for everyone.', i: big(<><path d="M8 50l14-14 10 8 20-22"/><path d="M40 22h12v12"/></>) }, | { t: 'See how you compare', p: 'Against your friends, the lowest gross and how the course really plays for everyone.', i: big(<><path d="M8 50l14-14 10 8 20-22"/><path d="M40 22h12v12"/></>) }, |
| supabase/functions/gam-evaluator/index.ts | 3116 | lowest_gross_women_90d:       "Women's course record", | lowest_gross_women_90d:       "Women's lowest gross", |
| supabase/functions/gam-evaluator/index.ts | 3117 | lowest_gross_women_all_time:  "Women's course record", | lowest_gross_women_all_time:  "Women's lowest gross", |
| supabase/functions/gam-evaluator/index.ts | 3265 | const message = `You now hold ${count} course records at ${course}.`; | const message = `You now hold ${count} lowest gross scores at ${course}.`; |
| src/pages/EchoV2Page.tsx | 158 | if (data.sources('course')) out.push(t('chat.sources.course', 'Course records')); | if (data.sources('course')) out.push(t('chat.sources.course', 'Lowest gross scores')); |
| supabase/functions/_shared/pushCopy.ts | 63 | title: '⚠️ Course record taken', | title: '⚠️ Lowest gross taken', |
| supabase/functions/_shared/pushCopy.ts | 67 | : 'Someone took your course record.' | : 'Someone took your lowest gross.' |
| src/components/explore-tab-new/friendRoundParts.tsx | 312 | push('record', t('discover.friendsRail.insight.record', { defaultValue: 'A new course record here' })); | push('record', t('discover.friendsRail.insight.record', { defaultValue: 'A new lowest gross here' })); |
| src/components/courses/CoursesPageHero.tsx | 309 | <div className="course-list-holder"><div className="course-list-record-label">COURSE RECORD</div><div className="course-list-holder-name" style={{ color: A.INK }}>{recordRow.holderName}</div></div> | <div className="course-list-holder"><div className="course-list-record-label">LOWEST GROSS</div><div className="course-list-holder-name" style={{ color: A.INK }}>{recordRow.holderName}</div></div> |
| src/components/likes/LikesSheet.tsx | 64 | if (s.kind === 'record') return { text: `Course record \u00B7 ${s.value}`, record: true }; | if (s.kind === 'record') return { text: `Lowest gross \u00B7 ${s.value}`, record: true }; |
| src/components/courses/courseListCardRules.ts | 25 | return row.course_record == null ? missing : { value: String(row.course_record), label: 'course record', tone: 'record' }; | return row.course_record == null ? missing : { value: String(row.course_record), label: 'lowest gross', tone: 'record' }; |
| src/components/courses/BrowseCourseCard.tsx | 88 | <div className="course-list-holder"><div className="course-list-record-label">COURSE RECORD</div><div className="course-list-holder-name">{top100 ? recordHolder : record.holderName}</div></div> | <div className="course-list-holder"><div className="course-list-record-label">LOWEST GROSS</div><div className="course-list-holder-name">{top100 ? recordHolder : record.holderName}</div></div> |
| src/components/friend-sheet/parts/UnsyncedPitchCard.tsx | 22 | { icon: <Trophy size={16} strokeWidth={2.2} />, title: 'Course records', sub: 'Who holds what, where' }, | { icon: <Trophy size={16} strokeWidth={2.2} />, title: 'Lowest gross scores', sub: 'Who holds what, where' }, |
| src/components/settings/SettingsPrivacyCard.tsx | 17 | leaderboards: { title: 'Leaderboards', sub: 'Who sees you ranked on the boards, Course Champions and course records.', lines: ['Any golfer sees where you rank.', 'Only your friends see you on the boards.', "You're left o | leaderboards: { title: 'Leaderboards', sub: 'Who sees you ranked on the boards, Course Champions and lowest gross scores.', lines: ['Any golfer sees where you rank.', 'Only your friends see you on the boards.', "You're l |
| src/components/profile/handicap/whs/sections/course-legends/drilldown/_shared/proBenchmark.ts | 184 | ? `The course record is ${recordGross - g} shy of ${first}'s predicted ${g}` | ? `The lowest gross is ${recordGross - g} shy of ${first}'s predicted ${g}` |
| src/lib/gam/visuals.ts | 70 | lowest_gross_women_90d:       "Women's course record", | lowest_gross_women_90d:       "Women's lowest gross", |
| src/lib/gam/visuals.ts | 71 | lowest_gross_women_all_time:  "Women's course record", | lowest_gross_women_all_time:  "Women's lowest gross", |
| src/features/explore-magazine/exploreCopy.tsx | 291 | '{{player}} took the course record from you with a {{gross}}. Your {{best}} had stood since {{month}}.', | '{{player}} took the lowest gross from you with a {{gross}}. Your {{best}} had stood since {{month}}.', |
| src/features/explore-magazine/exploreCopy.tsx | 298 | '{{player}} took the course record from you with a {{gross}}. Your best here is {{best}}.', | '{{player}} took the lowest gross from you with a {{gross}}. Your best here is {{best}}.', |
| src/features/explore-magazine/exploreCopy.tsx | 302 | return t('amateur.stream.headline.recordLost', '{{player}} took the course record from you with a {{gross}}.', { | return t('amateur.stream.headline.recordLost', '{{player}} took the lowest gross from you with a {{gross}}.', { |
| src/features/explore-magazine/exploreCopy.tsx | 368 | ? t('amateur.stream.headline.recordOwnToPar', 'You took the course record with a {{gross}}, {{topar}}.', { | ? t('amateur.stream.headline.recordOwnToPar', 'You took the lowest gross with a {{gross}}, {{topar}}.', { |
| src/features/explore-magazine/exploreCopy.tsx | 372 | : t('amateur.stream.headline.recordOwn', 'You took the course record with a {{gross}}.', { gross }); | : t('amateur.stream.headline.recordOwn', 'You took the lowest gross with a {{gross}}.', { gross }); |
| src/features/explore-magazine/exploreCopy.tsx | 378 | '{{player}} took the course record with a {{gross}}, {{topar}}. Your best here is {{best}}.', | '{{player}} took the lowest gross with a {{gross}}, {{topar}}. Your best here is {{best}}.', |
| src/features/explore-magazine/exploreCopy.tsx | 385 | '{{player}} took the course record with a {{gross}}, {{topar}}.', | '{{player}} took the lowest gross with a {{gross}}, {{topar}}.', |
| src/features/explore-magazine/exploreCopy.tsx | 389 | return t('amateur.stream.headline.recordTaken', '{{player}} took the course record with a {{gross}}.', { | return t('amateur.stream.headline.recordTaken', '{{player}} took the lowest gross with a {{gross}}.', { |
| src/features/explore-magazine/CourseShelf.tsx | 115 | parts.push(t('amateur.stream.list.eventRecord', 'New course record')); | parts.push(t('amateur.stream.list.eventRecord', 'New lowest gross')); |
| src/features/explore-magazine/courseHeadline.ts | 46 | ? t('amateur.stream.course.eventRecord', 'Course record — {{name}} shot {{gross}} here.', { | ? t('amateur.stream.course.eventRecord', 'Lowest gross — {{name}} shot {{gross}} here.', { |
| src/features/explore-magazine/courseHeadline.ts | 50 | : t('amateur.stream.course.eventRecordJoint', 'Course record — {{gross}}.', { gross: facts.lowGross }); | : t('amateur.stream.course.eventRecordJoint', 'Lowest gross — {{gross}}.', { gross: facts.lowGross }); |
| src/features/explore-magazine/AchievementCallout.tsx | 157 | title: t('amateur.stream.callout.record', 'New course record'), | title: t('amateur.stream.callout.record', 'New lowest gross'), |
| src/features/explore-magazine/AchievementCallout.tsx | 169 | title: t('amateur.stream.callout.netRecord', 'New net course record'), | title: t('amateur.stream.callout.netRecord', 'New lowest net'), |
| src/features/explore-magazine/AchievementCallout.tsx | 384 | label: t('amateur.stream.callout.courseRecord', 'Course record'), | label: t('amateur.stream.callout.courseRecord', 'Lowest gross'), |
| src/features/explore-magazine/AchievementCallout.tsx | 388 | defaultValue_one: '{{count}} shot better than the previous course record', | defaultValue_one: '{{count}} shot better than the previous lowest gross', |
| src/features/explore-magazine/AchievementCallout.tsx | 389 | defaultValue_other: '{{count}} shots better than the previous course record', | defaultValue_other: '{{count}} shots better than the previous lowest gross', |
| src/features/explore-magazine/AchievementCallout.tsx | 396 | label: t('amateur.stream.callout.netCourseRecord', 'Net course record'), | label: t('amateur.stream.callout.netCourseRecord', 'Lowest net'), |
| src/features/explore-magazine/PeopleShelf.tsx | 169 | lowest_gross_all_time: ['courseRecordHolder', 'Course record'], | lowest_gross_all_time: ['courseRecordHolder', 'Lowest gross'], |
| src/features/explore-magazine/PeopleShelf.tsx | 170 | lowest_gross_women_all_time: ['womensCourseRecordHolder', "Women's course record"], | lowest_gross_women_all_time: ['womensCourseRecordHolder', "Women's lowest gross"], |
| src/features/activity-v2/ActivityPageV2.tsx | 83 | crowns: { title: 'No records yet', sub: 'Course records, crowns, tiers and streaks land here as you play.' }, | crowns: { title: 'No records yet', sub: 'Lowest gross scores, crowns, tiers and streaks land here as you play.' }, |
| src/features/business/clubAnalytics/sections.tsx | 520 | rows.push({ name: 'Course record', meta: parts.length ? parts.join(' · ') : null, value: fmt(gross.value) }); | rows.push({ name: 'Lowest gross', meta: parts.length ? parts.join(' · ') : null, value: fmt(gross.value) }); |
| supabase/functions/gam-evaluator/index.ts |  | `You now hold ${count} lowest gross scores at ${course}.` | `You now hold the lowest gross in ${count} categories at ${course}.` |
| src/components/courses/course-detail/about/HeroCourseRecord.tsx |  | Course record | Lowest gross |
| src/lib/gam/visuals.ts |  | 'Net Record' | 'Lowest net' |

## Database (not changed — for Ben)

- `public.gam_emit_legend_pulse_event()` (latest definition `supabase/migrations/20260829045659_…sql:175`) composes the coalesced `legend_lost` notification message: `COALESCE(v_taker_name, 'Someone') || ' beat ' || v_count::text || ' of your course records at ' || COALESCE(v_course_name, 'this course') || '.'`. Suggested: `' of your lowest gross scores at '`.
- Stored `notifications.message` rows already written with the old wording are not rewritten; I can't see live rows (no SQL).
- No other function/view literal composing "course record" was found in the migrations folder.

## Notes

- `gam-evaluator` message reworded to `You now hold the lowest gross in ${count} categories at ${course}.` because `count` there counts records at one course, not courses.
- Edge functions edited but not deployed.
- Browser check not run (needs sign-in).
