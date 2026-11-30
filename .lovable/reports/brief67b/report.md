# Brief 67B — you, form and stat leaders

## Files touched
- `components/overview-v3/HeroSectionHead.tsx` — opt-in `tone?: 'you'` (default undefined → unchanged): eyebrow text span takes `AMBER` (#F7931E). CanonSectionHead untouched.
- `players-v2/field/FormTiles.tsx` — opt-in `size?: number` (default 24; default path passes no size to Tile → identical output). At 22: 22×22, radius 7, gap 3, labels 10px.
- `players-v2/you/YouAndTourCard.tsx` — hybrid section: head tone you, lede, one tappable `.ov48-card` (role button, Enter/Space, opacity press), no amber border; stack/labels/rows/foot per spec. Rules, figures, tap and analytics unchanged.
- `players-v2/front/FrontPage.tsx` — InFormSection, StatLeadersSection, All players card, caption; old Card/Kick/kickStyle/moreStyle/chStyle removed.
- `players-v2/playersRules.ts` — new `formTitle`, `statLeadersTitle`.
- `players-v2/players67.css` — 67B selectors.

## Tests
No existing test changed. `brief67Players.test.tsx` +6 (now 25). Affected 8 files 102/102; wider related set 68 files 1,015/1,015. Expected full total 11,379 + 6 = 11,385. Shards not run (after 67C).

## Notes
- formTitle pluralises "start" for a one-start lead ("over one start"); the brief's template reads "starts" — one-word deviation for grammar, report if unwanted.
- statLeadersTitle likewise reads "One different leader" for one tile.
- Browser/phone widths not checked.
