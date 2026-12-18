# Brief 219: STOP, one stale check

Suite (4 quarters): **15,414 checks / 1,195 files / 1 failing**. Baseline 15,392 / 1,194 / 0.
The 22 added checks are all in the new file `src/test/brief219.test.tsx`. Nothing deleted or renamed.

## The failing check

`src/test/reviewCourseSearch.test.tsx` > "wiring" > "Post or review opens the new sheet; CourseTagSheet loses only the review branch" (line 268)

Assertion, quoted:

    expect(tag).toContain(".or(`name.ilike.%${escaped}%,sub_country.ilike.%${escaped}%`).limit(50)");

Tool's words: `AssertionError: expected '/** Signed-off post tagger. Ordered s…' to contain '.or(`name.ilike.%${escaped}%,sub_coun…'`

Why it fails: it reads CourseTagSheet's source for the single whole-phrase filter chained straight into `.limit(50)`. Brief 219 section 2 replaces that with one filter per word; the phrase filter survives only for a query with no usable word, and the limit of 50 is applied after either. The source text it looks for no longer exists as one expression. Expected by the brief's rule change; not predicted by name.

## Proposed edit (not applied)

`.lovable/reviews/brief219/proposed-test-edits.diff`: that one line becomes three, asserting the word loop, the kept phrase fallback and the kept limit of 50. Verified in a scratch state (the file passes), then restored. No check file has been edited.
