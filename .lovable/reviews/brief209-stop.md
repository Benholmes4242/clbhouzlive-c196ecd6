# Brief 209 — stop: one existing check describes the old amber tile

Not edited. Waiting for approval of `.lovable/reviews/brief209/proposed-test-edits.diff`.

## The check

`src/test/brief21HomeClubButtons.test.tsx:28`
`Brief 21 G — home club sheet buttons are white > the light Request button keeps its amber`

Assertion, quoted:

    render(<RequestCourseCTA variant="hero" prefillName="Nowhere" />);
    expect(getComputedStyle(document.querySelector('[data-request-cta-primary]') as HTMLElement).backgroundColor).toBe(AMBER);

The tool's words:

    AssertionError: expected 'rgb(248, 250, 252)' to be 'rgb(247, 147, 30)' // Object.is equality

## Why it fails, and the clause

It renders the tile with the light default tone and expects an amber button.
Brief 209 removes that button:

- "No amber anywhere in this component."
- §1.7: "background #F8FAFC, colour #0A0A0C"
- §4: "both tones render this design and the light branch's styles are removed."

The brief names this class of failure as expected: "Existing tests that assert
the old amber tile (colours, the band, the 340px cap, the light button) are
expected to fail."

## Proposed replacement

Rename to `Brief 209: the retired light tone takes the same white button` and
assert the same white/not-amber pair the dark check beside it already asserts.
One check rewritten, none added or removed, so the file count stays at 3.

## Nothing else

The other two checks in that file pass unchanged. `brief26Search`,
`searchOverlay151` and `ep51SearchAndCarets` replace the tile with a stand-in
and pass unchanged.
