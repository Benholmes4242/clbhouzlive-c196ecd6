# Brief 72/73 follow-up — rulings

## Brief 72
1. en-XA: regeneration script not run. Its `pseudo()` function was loaded from scripts/i18n-pseudo.cjs and applied only to the new en values of keys changed in e9060c618d. Each line rewritten in place; every other line byte-identical (diff: 53 lines in common/courses/handicap.json, 53 keys). Entry style kept: `[~~…~~]` entries got pseudo(new en); four handicap.json entries that were not pseudo style kept their style (`[…]` wrapper or plain). reviewStepOne.test.tsx untouched.

| File | Key | Old | New |
|---|---|---|---|
| common.json | connectGhost.about.sub | `[~~Ĉőññéĉţ ýőúř ĥáñđíĉáƥ ţő šéé ýőúř šĉőříñĝ áṽéřáĝé áţ ţĥíš ĉőúřšé áĝáíñšţ ɱéɱƀéřš, ýőúř ƒříéñđš áñđ ţĥé ĉőúřšé řéĉőřđ.~~]` | `[~~Ĉőññéĉţ ýőúř ĥáñđíĉáƥ ţő šéé ýőúř šĉőříñĝ áṽéřáĝé áţ ţĥíš ĉőúřšé áĝáíñšţ ɱéɱƀéřš, ýőúř ƒříéñđš áñđ ţĥé ļőŵéšţ ĝřőšš.~~]` |
| common.json | comments.standingRecord | `[~~Ĉőúřšé řéĉőřđ ĥéřé · {{value}}~~]` | `[~~Ļőŵéšţ ĝřőšš · {{value}}~~]` |
| courses.json | amateur.shelf.holdsCourseRecord | `[~~Ĥőļđš ţĥé ĉőúřšé řéĉőřđ~~]` | `[~~Ĥőļđš ţĥé ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.shelf.holdsCourseRecords_one | `[~~Ĥőļđš á ĉőúřšé řéĉőřđ~~]` | `[~~Ĥőļđš ţĥé ļőŵéšţ ĝřőšš áţ őñé ĉőúřšé~~]` |
| courses.json | amateur.shelf.holdsCourseRecords_other | `[~~Ĥőļđš {{count}} ĉőúřšé řéĉőřđš~~]` | `[~~Ĥőļđš ţĥé ļőŵéšţ ĝřőšš áţ {{count}} ĉőúřšéš~~]` |
| courses.json | amateur.shelf.recordReason.courseRecordHolder | `[~~Ĉőúřšé řéĉőřđ ĥőļđéř~~]` | `[~~Ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.shelf.recordReason.womensCourseRecordHolder | `[~~Ŵőɱéñ'š ĉőúřšé řéĉőřđ ĥőļđéř~~]` | `[~~Ŵőɱéñ'š ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.stream.callout.courseRecord | `[~~Ĉőúřšé řéĉőřđ~~]` | `[~~Ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.stream.callout.netCourseRecord | `[~~Ñéţ ĉőúřšé řéĉőřđ~~]` | `[~~Ļőŵéšţ ñéţ~~]` |
| courses.json | amateur.stream.callout.netRecord | `[~~Ñéŵ ñéţ ĉőúřšé řéĉőřđ~~]` | `[~~Ñéŵ ļőŵéšţ ñéţ~~]` |
| courses.json | amateur.stream.callout.record | `[~~Ñéŵ ĉőúřšé řéĉőřđ~~]` | `[~~Ñéŵ ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.stream.callout.recordMargin_one | `[~~{{count}} šĥőţ ƀéţţéř ţĥáñ ţĥé ƥřéṽíőúš ĉőúřšé řéĉőřđ~~]` | `[~~{{count}} šĥőţ ƀéţţéř ţĥáñ ţĥé ƥřéṽíőúš ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.stream.callout.recordMargin_other | `[~~{{count}} šĥőţš ƀéţţéř ţĥáñ ţĥé ƥřéṽíőúš ĉőúřšé řéĉőřđ~~]` | `[~~{{count}} šĥőţš ƀéţţéř ţĥáñ ţĥé ƥřéṽíőúš ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.stream.headline.recordLost | `[~~{{player}} ţőőǩ ýőúř ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}.~~]` | `[~~{{player}} ţőőǩ ţĥé ļőŵéšţ ĝřőšš ƒřőɱ ýőú ŵíţĥ á {{gross}}.~~]` |
| courses.json | amateur.stream.headline.recordLostBest | `[~~{{player}} ţőőǩ ýőúř ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}. Ýőúř ƀéšţ ĥéřé íš {{best}}.~~]` | `[~~{{player}} ţőőǩ ţĥé ļőŵéšţ ĝřőšš ƒřőɱ ýőú ŵíţĥ á {{gross}}. Ýőúř ƀéšţ ĥéřé íš {{best}}.~~]` |
| courses.json | amateur.stream.headline.recordLostGap | `[~~Ţőőǩ ýőúř ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}. Ýőúř ƀéšţ íš {{delta}} ƀéĥíñđ.~~]` | `[~~Ţőőǩ ţĥé ļőŵéšţ ĝřőšš ƒřőɱ ýőú ŵíţĥ á {{gross}}. Ýőúř ƀéšţ íš {{delta}} ƀéĥíñđ.~~]` |
| courses.json | amateur.stream.headline.recordLostSince | `[~~{{player}} ţőőǩ ýőúř ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}. Ýőúř {{best}} ĥáđ šţőőđ šíñĉé {{month}}.~~]` | `[~~{{player}} ţőőǩ ţĥé ļőŵéšţ ĝřőšš ƒřőɱ ýőú ŵíţĥ á {{gross}}. Ýőúř {{best}} ĥáđ šţőőđ šíñĉé {{month}}.~~]` |
| courses.json | amateur.stream.headline.recordOwn | `[~~Ýőú ţőőǩ ţĥé ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}.~~]` | `[~~Ýőú ţőőǩ ţĥé ļőŵéšţ ĝřőšš ŵíţĥ á {{gross}}.~~]` |
| courses.json | amateur.stream.headline.recordOwnToPar | `[~~Ýőú ţőőǩ ţĥé ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}, {{topar}}.~~]` | `[~~Ýőú ţőőǩ ţĥé ļőŵéšţ ĝřőšš ŵíţĥ á {{gross}}, {{topar}}.~~]` |
| courses.json | amateur.stream.headline.recordTaken | `[~~{{player}} ţőőǩ ţĥé ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}.~~]` | `[~~{{player}} ţőőǩ ţĥé ļőŵéšţ ĝřőšš ŵíţĥ á {{gross}}.~~]` |
| courses.json | amateur.stream.headline.recordTakenBest | `[~~{{player}} ţőőǩ ţĥé ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}, {{topar}}. Ýőúř ƀéšţ ĥéřé íš {{best}}.~~]` | `[~~{{player}} ţőőǩ ţĥé ļőŵéšţ ĝřőšš ŵíţĥ á {{gross}}, {{topar}}. Ýőúř ƀéšţ ĥéřé íš {{best}}.~~]` |
| courses.json | amateur.stream.headline.recordTakenToPar | `[~~{{player}} ţőőǩ ţĥé ĉőúřšé řéĉőřđ ŵíţĥ á {{gross}}, {{topar}}.~~]` | `[~~{{player}} ţőőǩ ţĥé ļőŵéšţ ĝřőšš ŵíţĥ á {{gross}}, {{topar}}.~~]` |
| courses.json | amateur.stream.kicker.courseRecord | `[~~Ĉőúřšé řéĉőřđ~~]` | `[~~Ļőŵéšţ ĝřőšš~~]` |
| courses.json | amateur.stream.list.eventRecord | `[~~Ñéŵ ĉőúřšé řéĉőřđ~~]` | `[~~Ñéŵ ļőŵéšţ ĝřőšš~~]` |
| courses.json | courseDetail.youTab.grabs.grossHeld | `[~~Gross record — {{value}}~~]` | `[~~Ļőŵéšţ ĝřőšš — {{value}}~~]` |
| courses.json | courseDetail.youTab.grabs.held | `[~~{{name}} ĥőļđš ţĥé ĉőúřšé řéĉőřđ ĥéřé ŵíţĥ {{value}}.~~]` | `[~~{{name}} ĥőļđš ţĥé ļőŵéšţ ĝřőšš ĥéřé ŵíţĥ {{value}}.~~]` |
| courses.json | courseDetail.youTab.grabs.notPlayed | `[~~Ñő ĉőúřšé řéĉőřđ ĥéřé ýéţ. Íţ íš ţĥéřé ƒőř ţĥé ţáǩíñĝ.~~]` | `[~~Ñő ļőŵéšţ ĝřőšš ĥéřé ýéţ. Íţ íš ţĥéřé ƒőř ţĥé ţáǩíñĝ.~~]` |
| courses.json | courseDetail.youTab.grabs.played | `[~~Ñő ĉőúřšé řéĉőřđ ĥéřé ýéţ. Ýőúř {{score}} ŵőúļđ ţáǩé íţ.~~]` | `[~~Ñő ļőŵéšţ ĝřőšš ĥéřé ýéţ. Ýőúř {{score}} ŵőúļđ ţáǩé íţ.~~]` |
| courses.json | courseDetail.youTab.grabs.yours | `[~~Ýőú ĥőļđ ţĥé ĉőúřšé řéĉőřđ ĥéřé ŵíţĥ {{value}}.~~]` | `[~~Ýőú ĥőļđ ţĥé ļőŵéšţ ĝřőšš ĥéřé ŵíţĥ {{value}}.~~]` |
| courses.json | courseDetail.youTab.grabs.heldJointTwo | `[~~{{first}} áñđ {{second}} ĵőíñţļý ĥőļđ ţĥé ĉőúřšé řéĉőřđ ĥéřé ŵíţĥ {{value}}.~~]` | `[~~{{first}} áñđ {{second}} ĵőíñţļý ĥőļđ ţĥé ļőŵéšţ ĝřőšš ĥéřé ŵíţĥ {{value}}.~~]` |
| courses.json | courseDetail.youTab.grabs.heldJointMany | `[~~{{first}} áñđ {{count}} őţĥéřš ĵőíñţļý ĥőļđ ţĥé ĉőúřšé řéĉőřđ ĥéřé ŵíţĥ {{value}}.~~]` | `[~~{{first}} áñđ {{count}} őţĥéřš ĵőíñţļý ĥőļđ ţĥé ļőŵéšţ ĝřőšš ĥéřé ŵíţĥ {{value}}.~~]` |
| courses.json | courseDetail.youTab.grabs.yoursJointTwo | `[~~Ýőú áñđ {{other}} ĵőíñţļý ĥőļđ ţĥé ĉőúřšé řéĉőřđ ĥéřé ŵíţĥ {{value}}.~~]` | `[~~Ýőú áñđ {{other}} ĵőíñţļý ĥőļđ ţĥé ļőŵéšţ ĝřőšš ĥéřé ŵíţĥ {{value}}.~~]` |
| courses.json | courseDetail.youTab.grabs.yoursJointMany | `[~~Ýőú áñđ {{count}} őţĥéřš ĵőíñţļý ĥőļđ ţĥé ĉőúřšé řéĉőřđ ĥéřé ŵíţĥ {{value}}.~~]` | `[~~Ýőú áñđ {{count}} őţĥéřš ĵőíñţļý ĥőļđ ţĥé ļőŵéšţ ĝřőšš ĥéřé ŵíţĥ {{value}}.~~]` |
| courses.json | courseDetail.youTab.projection.recordMark | `[~~Řéĉőřđ {{gross}}~~]` | `[~~Ļőŵéšţ ĝřőšš {{gross}}~~]` |
| courses.json | courseDetail.youTab.projection.rangeRecordAbove | `[~~Your range here is <b>{{low}} to {{high}}</b>. The record is <b>{{record}}</b>, so on your ordinary golf <b>you would hold it</b>.~~]` | `[~~Ýőúř řáñĝé ĥéřé íš <b>{{low}} ţő {{high}}</b>. Ţĥé ļőŵéšţ ĝřőšš íš <b>{{record}}</b>, šő őñ ýőúř őřđíñářý ĝőļƒ <b>ýőú ŵőúļđ ĥőļđ íţ</b>.~~]` |
| courses.json | courseDetail.youTab.projection.rangeRecordInside | `[~~Your range here is <b>{{low}} to {{high}}</b>. The record is <b>{{record}}</b>, so <b>it is yours on a good day</b>.~~]` | `[~~Ýőúř řáñĝé ĥéřé íš <b>{{low}} ţő {{high}}</b>. Ţĥé ļőŵéšţ ĝřőšš íš <b>{{record}}</b>, šő <b>íţ íš ýőúřš őñ á ĝőőđ đáý</b>.~~]` |
| courses.json | courseDetail.youTab.projection.rangeRecordBelow | `[~~Your range here is <b>{{low}} to {{high}}</b>. The record is <b>{{record}}</b>, so <b>it would take better than your best here</b>.~~]` | `[~~Ýőúř řáñĝé ĥéřé íš <b>{{low}} ţő {{high}}</b>. Ţĥé ļőŵéšţ ĝřőšš íš <b>{{record}}</b>, šő <b>íţ ŵőúļđ ţáǩé ƀéţţéř ţĥáñ ýőúř ƀéšţ ĥéřé</b>.~~]` |
| courses.json | courseDetail.youTab.projection.rangeWithRecord | `[~~Ýőúř řáñĝé ĥéřé íš {{low}} ţő {{high}}. Ţĥé řéĉőřđ íš {{record}} — ýőú ĥáṽé ƥļáýéđ ţő ţĥáţ šţáñđářđ {{count}} ţíɱéš íñ ýőúř ļášţ {{sample}} řőúñđš.~~]` | `[~~Ýőúř řáñĝé ĥéřé íš {{low}} ţő {{high}}. Ţĥé ļőŵéšţ ĝřőšš íš {{record}} — ýőú ĥáṽé ƥļáýéđ ţő ţĥáţ šţáñđářđ {{count}} ţíɱéš íñ ýőúř ļášţ {{sample}} řőúñđš.~~]` |
| courses.json | courseDetail.youTab.projection.rangeWithRecordUnbeaten | `[~~Ýőúř řáñĝé ĥéřé íš {{low}} ţő {{high}}. Ţĥé řéĉőřđ íš {{record}}, {{gap}} úñđéř ýőúř ţýƥíĉáļ řőúñđ.~~]` | `[~~Ýőúř řáñĝé ĥéřé íš {{low}} ţő {{high}}. Ţĥé ļőŵéšţ ĝřőšš íš {{record}}, {{gap}} úñđéř ýőúř ţýƥíĉáļ řőúñđ.~~]` |
| courses.json | courseDetail.youTab.projection.handicapOnlyRecord | `[~~Ţĥé řéĉőřđ ĥéřé íš {{record}}. Ƥļáý ţő ýőúř ĥáñđíĉáƥ áñđ ýőú ţáǩé íţ.~~]` | `[~~Ţĥé ļőŵéšţ ĝřőšš ĥéřé íš {{record}}. Ƥļáý ţő ýőúř ĥáñđíĉáƥ áñđ ýőú ţáǩé íţ.~~]` |
| courses.json | courseDetail.youTab.projection.handicapOnlyRecordAbove | `[~~Ţĥé řéĉőřđ ĥéřé íš {{record}}, {{gap}} úñđéř á řőúñđ ƥļáýéđ ţő ýőúř ĥáñđíĉáƥ.~~]` | `[~~Ţĥé ļőŵéšţ ĝřőšš ĥéřé íš {{record}}, {{gap}} úñđéř á řőúñđ ƥļáýéđ ţő ýőúř ĥáñđíĉáƥ.~~]` |
| courses.json | courseDetail.featured.courseRecord | `[~~Ĉőúřšé řéĉőřđ~~]` | `[~~Ļőŵéšţ ĝřőšš~~]` |
| courses.json | courseDetail.featured.courseRecordJoint | `[~~Ĵőíñţ ĉőúřšé řéĉőřđ~~]` | `[~~Ĵőíñţ ļőŵéšţ ĝřőšš~~]` |
| courses.json | discover.feat.kind.crown | `[~~Ĉőúřšé řéĉőřđ~~]` | `[~~Ļőŵéšţ ĝřőšš~~]` |
| courses.json | discover.friendsRail.insight.record | `[~~Á ñéŵ ĉőúřšé řéĉőřđ ĥéřé~~]` | `[~~Á ñéŵ ļőŵéšţ ĝřőšš ĥéřé~~]` |
| courses.json | discover.golfThisWeek.moment.label.courseRecord | `[~~ĈŐÚŘŠÉ ŘÉĈŐŘĐ~~]` | `[~~Ļőŵéšţ ĝřőšš~~]` |
| courses.json | discover.row.crownCourseRecord | `[~~Ñéŵ ĉőúřšé řéĉőřđ~~]` | `[~~Ñéŵ ļőŵéšţ ĝřőšš~~]` |
| courses.json | discover.wire.action.crownRecord | `[~~Ñéŵ ĉőúřšé řéĉőřđ~~]` | `[~~Ñéŵ ļőŵéšţ ĝřőšš~~]` |
| courses.json | statBrowse.sample.record | `[~~řéĉőřđ {{score}}~~]` | `[~~ļőŵéšţ ĝřőšš {{score}}~~]` |
| handicap.json | whsConnect.intro.promises.leaderboards.line | `Course records, crowns and champions.` | `Lowest gross scores, crowns and champions.` |
| handicap.json | career.recordsKicker | `[COURSE RECORDS]` | `[Lowest gross scores]` |
| handicap.json | career.recordsDefinition | `[A record is won where someone else has played the course too. The rest are held because nobody has been there yet.]` | `[A lowest gross is won where someone else has played the course too. The rest are held because nobody has been there yet.]` |
| handicap.json | career.recordsNoFieldData | `[Course records held. How many were won against a field is not measured yet.]` | `[Lowest gross scores held. How many were won against a field is not measured yet.]` |

2. gam-evaluator: message now `You now hold ${count} lowest scores at ${course}.` No singular form exists in the code (count is always record_count + 1 ≥ 2), so none added.
3. Deployed: gam-evaluator, gam-notifications-dispatcher, and pushCopy importers process-push-queue, gam-weekly-digest, played-rating-reminders, sync-whs-due, reconcile-course-videos.
4. gam_emit_legend_pulse_event untouched. No SQL, no migrations.

## Brief 73
5. TheArgumentSection: higher/lower props and fallback removed; `rows` required. Count-neutral test edits forced by the removal (assertions unchanged): TheArgumentSection.test.tsx renderSection default `higher={[]} lower={[]}` → `rows={[]}`, and five calls `higher:/lower:` → `rows:`; brief73Top100OneChart.test.tsx case "(a) no … text renders" dropped its higher/lower props; top100GolfersVersus.test.tsx two renders dropped `higher={[]} lower={[]}`.
   Removed test (tested only the removed fallback): brief73Top100OneChart.test.tsx "(a) the chart renders from higher and lower when rows is absent" — `expect(container.querySelectorAll('[data-compare-row]').length).toBe(r.filter(x => x.divergence !== 0).length)`.
6. .t100b-argument-button removed from the line-3 reset list and its own rule.
7. argumentGroups(): no src import outside tests. Deleted it and the ArgumentGroups type, and the whole file src/components/courses/top100/__tests__/theArgument.test.ts (7 tests, all argumentGroups only): "exposes both ranks within the qualifying set without changing divergence", "splits risers and fallers into their own groups", "caps each group at three, largest divergence first, published rank breaks ties", "equal divergences order by published rank", "excludes courses whose divergence is zero", "a course with fewer than two ratings never appears", "returns two empty groups when fewer than three courses qualify". ARGUMENT_ROWS export stays (now unused).

## Tests
Four sequential shards, json reporter: 2,753 / 2,729 / 2,857 / 3,088 = 11,427 tests, 1,015 files, 0 failed, 0 skipped. Before 11,435 / 1,016. Delta −8 / −1: theArgument.test.ts −7 (file removed), brief73Top100OneChart.test.tsx −1. Build OK.

## Brief 71
Not built: no Brief 71 was uploaded in this conversation.
