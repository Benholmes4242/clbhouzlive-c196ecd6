# Exact proposed changes — profileCoursesVoice.test.tsx only

No changes have been applied. The file has one test; it would retain one test. All unlisted assertions and its existing provider/mocks stay unchanged.

The first failure is line 34: `AssertionError: expected 'Courses1 course in England0Top 100In …' to contain 'Andrew\'s golf, plotted'`.

| Current line | Old assertion | Proposed new assertion | Reason |
|---|---|---|---|
| 34 | `expect(text).toContain("Andrew's golf, plotted")` | `expect(container.querySelector('[data-testid="pc100-where"]')).toBeNull()` | One-country fixture must not render Where. |
| 35 | `expect(text).toContain('HOW Andrew RATES')` | `expect(container.querySelector('[data-testid="your-signature"] .ov48-kicker')?.textContent).toBe('How Andrew rates')` | Named visitor kicker per ruling. |
| 36 | `expect(text).toContain('What Andrew actually rewards')` | `expect(container.querySelector('[data-testid="your-signature"] h2')?.textContent).toBe('Andrew rewards design')` | Data-driven signature heading replaces the generic title. |
| 38 | `expect(text).toContain('AVERAGE RATING')` | `expect(container.querySelector('.pc100-tiles > :nth-child(2) > span')?.textContent).toBe('Average')` | New tile's label, same member-average ownership. |
| 39 | `expect(text).toContain("That’s Andrew's journey so far.")` | `expect(container.querySelector('.pc100-footer')?.textContent).toBe('1 course')` | The italic journey line is explicitly replaced by the archive count. |
| 43 | `expect(text).toContain('Their golf, plotted')` | `expect(container.querySelector('[data-testid="pc100-where"]')).toBeNull()` | Where remains absent with one country after rerender. |
| 44 | `expect(text).toContain('HOW THEY RATE')` | `expect(container.querySelector('[data-testid="your-signature"] .ov48-kicker')?.textContent).toBe('How Member rates')` | No-pronoun kicker ruling; current unnamed fallback is Member. |
| 45 | `expect(text).toContain('They are a design voter')` | `expect(text).toContain('Member is a design voter')` | Current unnamed fallback uses Member; needs explicit approval, not silently changed. |
| 46 | `expect(text).toContain('That’s their journey so far.')` | `expect(container.querySelector('.pc100-footer')?.textContent).toBe('1 course')` | Removed journey footer, neutral count retained. |

Lines 37, 40, 47 and 50 remain exactly unchanged. In particular, named third-person signature sentences and the checks excluding viewer-addressed copy remain protected.

If the unnamed fallback should remain They in the *lede* while the kicker avoids pronouns, that needs an app-only ruling instead of approving line 45 as listed; neither option has been applied after the failure.
