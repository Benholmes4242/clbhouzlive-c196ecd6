# Brief 211 — STOP: existing checks that fail, awaiting approval

Not edited. `src/test/adminCommandCentreV3.test.tsx` is byte-for-byte as it was.

## What fails

All 29 failing checks are in `src/test/adminCommandCentreV3.test.tsx`, with the
tool's own words on every one:

    AssertionError: expected "spy" to be called 2 times, but got 3 times

Cause: that file's shared `mount()` helper (line 49) waits for exactly two
server calls. The Tours cell adds the brief's one feeds request
(`get_admin_feeds_health`), so the helper fails before any check body runs.
Two of the 29 would also fail on their own body once past the helper:

- line 59 `shows the broken status and six October health cells` —
  `expect(container.querySelectorAll('.status-cell')).toHaveLength(6)` and the
  label list `['EG sync', 'Cron', 'Echo', 'Push', 'Queue', 'Errors']`.

No check asserted the old two-day rankings rule, so none failed for it.

## Proposed edit (`.lovable/reviews/brief211/proposed-test-edits.diff`)

Proved on a copy: 33 of 33 pass in that file with it applied; original restored.

1. Add one mock of the shared feeds read (four tours, none stale), so the
   helper still sees its two calls. 2 lines added, 0 removed.
2. Line 59, renamed and rewritten:
   - name `shows the broken status and six October health cells` →
     `shows the broken status and seven health cells, Tours last`
   - `toHaveLength(6)` → `toHaveLength(7)`
   - label list gains `'Tours'` at the end.
   Why: the brief adds the seventh cell after Errors.

Nothing deleted. The two other names that say "six" (lines 58 and 60) are left
alone; say if you want them reworded.
