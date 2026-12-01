# Brief 75A — event switcher place spacing

- `src/styles/tour-overview-hybrid.css:35`: added `gap:0;` to `.ov48-switcher-events > button`. Rest of rule, name/place rules and shared Button unchanged.
- `src/test/brief75EventSwitcher.test.tsx`: authorised assertion added inside existing case (f): the `.ov48-switcher-events > button` rule contains `gap:0`. Case count unchanged.

Measured at 390px (DP World, Chromium): button row-gap 0px; name bottom → place top = 1.00px for Australian Open and Nedbank Golf Challenge. Screenshot `dpworld-390.png`.

Shards (sequential, JSON): 2,781 / 2,711 / 2,865 / 3,086 = 11,443 tests, 1,020 files, 0 failed, 0 skipped. Matches baseline 11,443 / 1,020.
