# Brief 197 — built, full checks waiting

- `sections.tsx`: both tile labels now say "average".
- Authorised edits applied to `src/test/cb92HowItPlays.test.tsx` (see `test-edits.diff`):
  - line 34: `'81.7typical 18-hole score'` → `'81.7average 18-hole score'`
  - line 65: `'–typical 18-hole score, once a full round is in'` → `'–average 18-hole score, once a full round is in'`
- New `src/test/brief197.test.tsx`: 6 cases, all pass. Typecheck exit 0.
- Focused run, 17 Your courses files: 138 of 139. The one failure is Brief 196's open CB94 "1st hardest" stop
  (`.lovable/reports/brief196/stop.md`), not caused by this brief.
- Related checks, s1–s4 and reconciliation wait on that CB94 answer.
