# Brief 106 — awaiting conflict ruling

Implementation has not started. The supplied brief and mock are archived beside this report. The standing conflict rule requires quoting both instructions and waiting rather than choosing one.

## Conflicts in changed elements

1. **Range captions** — `brief.md:19–20`: “if that run lasts to today, ‘Since d Mon’”, with HIGH using the same rule. In `mock106_profile_handicap.html:75`, the fewer-than-twenty phone has current/LOW **14.2** but its LOW caption is **“1 Nov”**, not “Since 1 Nov”; the plus phone has current/LOW **+0.7** but its caption is **“30 Oct”**, not “Since 30 Oct”.
2. **Locked next-round copy** — `brief.md:43`: “When lockFacts is non-null, prefix ‘It can't go up, whatever you shoot. ’”. The plus phone in `mock106_profile_handicap.html:75` displays **“Locked”** on ladder row 1 but its How copy starts **“A 69 or better at Royal Cinque Ports brings it down to +0.9.”**, omitting that prefix.
3. **Reauthentication dimming** — `brief.md:83`: “Everything below the card renders at opacity .45 and stays usable.” The mock defines **`.fade{opacity:.4}`** at `mock106_profile_handicap.html:74` and uses it for that content at line 75.

Please rule whether the brief or mock controls each difference, or give one precedence ruling for all three. The first conflict affects section 1, so the requested in-order implementation cannot proceed past its first section without that ruling.

## Current evidence

- App files changed: none.
- Test files changed, added, deleted or run: none.
- Baseline remains the accepted **11,866 tests / 1,053 files**; no new suite result is claimed.
- No SQL, migrations, new queries, `feed_config` or pool-cap changes.
- Focused tests, four sequential JSON shards, per-file reconciliation and preview screenshots remain pending implementation.

## Files changed for this intake

- Added `.lovable/reports/brief106/brief.md` (unaltered upload).
- Added `.lovable/reports/brief106/mock106_profile_handicap.html` (unaltered upload).
- Added `.lovable/reports/brief106/report.md` (this conflict report, not a completion report).
- Updated `roadmap.md` with Brief 106 and its blocker.