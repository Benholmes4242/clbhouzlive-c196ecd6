# The two authorized continuation corrections

No cases added, removed or renamed; all 73 affected files retained 841 cases and passed 841/841 after these edits. The file-by-file accounting is in `reconciliation.json`.

## coursesHeroPlaceScrim.test.tsx — layers the shared photo-band fade beneath the text

Before: `expect(layers[1].style.zIndex).toBe('1')`.

After:
```tsx
expect(layers[1].classList.contains('cp82-hero')).toBe(true);
expect(readFileSync('src/components/courses/course-detail/coursePageTop82.css', 'utf8')).toMatch(/\.cp82-hero\s*\{[^}]*z-index:1/);
```

Why: the canonical CSS class owns the layer's z-index rather than inline style. All fade/token/position/inset/text-containment assertions unchanged. File before/after: 10/10 cases.

## coursesListPhotoCards.test.tsx — browse cards sit 10px apart in card view

Before: `expect(first.parentElement?.nextElementSibling).toBe(second.parentElement)`.

After: `expect(first.nextElementSibling).toBe(second)`.

Why: the adjacent card wrappers are direct siblings. The same case still asserts 10px adjacent-ranked gap, 0px last-ranked bottom margin, 22px divider top margin and 12px first-unranked top margin. Existing flush-list case unchanged. File before/after: 20/20 cases.

The exact source diff is in `approved-two-corrections.diff`. No other assertion or app code was edited in this continuation.
