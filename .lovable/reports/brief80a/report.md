# Brief 80A — STOPPED at shard 3

Baseline 11,534 / 1,028. Shards 1–2 passed (2,861/258, 2,734/258). Shard 3: 2,858 passed, 2 failed. Shard 4 not run.

Failures (src/test/whatsBeenPlayed.test.tsx, not on the authorised list):
- :43 `area tabs > county, nation, then GB&I, Europe, USA, Middle East and Rest of world in that order` — fixture `usa` is subCountry 'United States', country 'Rest of World'; under Ben's ruling (isUsa reads country) it no longer lands in USA.
- :51 `area tabs > skips a world tab whose label repeats an earlier tab` — US fixtures use country 'Rest of World' and subCountry 'USA'.

Both fixtures encode the old data shape the ruling corrects. Proposed fix: change the US fixtures to country 'USA', subCountry = state, region null, and update expected labels/ids. Awaiting approval.

Stored US values (Ben's reads): Ridgepointe Country Club = Arkansas / USA / null; Plum Creek Golf Course = Texas / USA / null; Annandale Golf Club (Private) = Mississippi / USA / null.

Unmapped groupings: none map to no pill — Rest of world is the catch-all. Britain & Ireland → GB&I; Continental Europe → Europe; USA → USA; Oceania, Asia, Africa, Central and South America, Caribbean, Rest of World → Rest of world. Middle East grouping reaches the Middle East pill only for sub_countries in MIDDLE_EAST_NATIONS (UAE, Qatar, Bahrain, Oman, Saudi Arabia, Kuwait, Jordan, Israel, Lebanon); any other of its 9 nations falls to Rest of world. Courses with continent 'Europe' outside Continental Europe join Europe. Nothing changed for these.
