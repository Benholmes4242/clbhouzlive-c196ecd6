# Teaching pro hero tiles — layout correction

## Change and cause

The doubled `.pf98-coach-tile.pf98-coach-tile` rule overrode the shared tile's flex column with `display:block`, putting the inline figure and label together. Only this rule changed: `display:flex; flex-direction:column; align-items:center; justify-content:center`, minimum height **78px** and padding **12px 8px**, matching the adjacent Posts tile. `height:auto`, `white-space:normal` and text alignment remain. The separate `position:relative` rule and arrow rule (`position:absolute; top:8px; right:9px`) are unchanged. No other stylesheet rule changed.

## Browser evidence

`computed-layout.json` records four isolated browser-only probes using served project CSS: widths **320/390**, with null and measured average figures. Each confirms figure, label and caption bounding offsets match Posts exactly; padding and rendered height match; coach alignment is centred flex-column, wrapping remains normal and the arrow positioning is unchanged. All four screenshots in `screenshots/` show stacked text and were visually inspected. These are isolated class probes, **not authenticated profile screenshots or live coaching data readback**. Signed-in profile access was refused during Brief 112; that limitation remains. The automatic build signal reports **build OK** after the edit.

## Tests and baseline

No existing test was edited, renamed, deleted or rewritten. The existing coach108 tile case verifies two coaching handoff buttons and independent tap routing; it does not measure CSS geometry. Layout is checked with the real-browser probes above rather than a jsdom styling assertion.

Individual commands, each run alone in its own call:

```text
bunx vitest run src/test/coach108.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/coach-hero-tiles/focused/coach108.json
bunx vitest run src/test/coach109.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/coach-hero-tiles/focused/coach109.json
bunx vitest run src/test/profile98.test.tsx --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/coach-hero-tiles/focused/profile98.json
```

| File | Before | After | Result |
|---|---:|---:|---|
| src/test/coach108.test.tsx | 67 | 67 | 67 passed |
| src/test/coach109.test.tsx | 52 | 52 | 52 passed |
| src/test/profile98.test.tsx | 20 | 20 | 20 passed |

Focused total: **139/139 in three files**, all unchanged, no failures. JSON and logs retained in `focused/`.

Brief 112's shard 2 passed and was committed at **236aa08f21** before these isolated runs. Finish its remaining sequential shards and commit its reconciled full-suite total, then use that latest committed total as the baseline for this request's separate four sequential JSON shards, one call each. No test count delta is expected from the coach correction. Any failure stops work and must be reported verbatim without changing a test.

```text
bunx vitest run --shard=N/4 --maxWorkers=2 --reporter=default --reporter=json --outputFile=.lovable/reports/coach-hero-tiles/full-suite/shard-N.json
```

No SQL, migrations, deployment or publication.