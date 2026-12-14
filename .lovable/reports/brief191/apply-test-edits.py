"""Brief 191 — the exact existing-test edits proposed in .lovable/reviews/brief191-stop.md.
Every replacement must match exactly once; nothing else is touched."""
import sys
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:70], s.count(a))
        s = s.replace(a, b)
    open(path, 'w').write(s)

# 1 cb90ReviewsNeutral
edit('src/test/cb90ReviewsNeutral.test.tsx', [
  ("useBusinessProfile: () => ({ data: { club_id: state.clubId }, isLoading: false })",
   "useBusinessProfile: () => ({ data: { club_id: state.clubId, is_verified: true }, isLoading: false })"),
  ("it.each([0, 3])('summary Awaiting stays white with a count of %s; list notices stay neutral', count => {",
   "it.each([0, 3])('summary Waiting stays white with a count of %s; list notices stay neutral', count => {"),
  ("    const cell = screen.getByText('Awaiting').parentElement;",
   "    const cell = container.querySelector('[data-reviews-stats]')?.firstElementChild;"),
])
# 2 cb101ReplySheetLine
edit('src/test/cb101ReplySheetLine.test.tsx', [
  ("useBusinessProfile: () => ({ data: { club_id: state.clubId }, isLoading: false })",
   "useBusinessProfile: () => ({ data: { club_id: state.clubId, is_verified: true }, isLoading: false })"),
  ("const LINE = 'Posted publicly as the business';\n", ""),
  ("""    const lines = within(dialog).getAllByText(LINE);
    expect(lines).toHaveLength(1);
    const header = screen.getByText('Reply to review').parentElement as HTMLElement;
    expect(header.textContent).toContain(LINE);
    expect(header.contains(lines[0])).toBe(true);""",
   """    const lines = dialog.querySelectorAll('[data-review-posted-as]');
    expect(lines).toHaveLength(1);
    const header = screen.getByText('Reply to review').parentElement as HTMLElement;
    expect(header.contains(lines[0])).toBe(true);"""),
  ("""    expect(row.textContent).toBe('0/1000');
    // The counter keeps the same colour ground as the header identity line.
    expect(counter.style.color).toBe(within(dialog).getByText(LINE).style.color);""",
   """    expect(row.textContent).toBe('0/1000');"""),
])
# 3 brief184
edit('src/test/brief184.test.tsx', [
  ("useBusinessProfile: () => ({ data: { club_id: 'club' }, isLoading: false })",
   "useBusinessProfile: () => ({ data: { club_id: 'club', is_verified: true }, isLoading: false })"),
])
# 4 brief189
edit('src/test/brief189.test.tsx', [
  ("useBusinessProfile: () => ({ data: { club_id: 'club', name: state.businessName }, isLoading: false })",
   "useBusinessProfile: () => ({ data: { club_id: 'club', name: state.businessName, is_verified: true }, isLoading: false })"),
  ("    expect(state.calls[0][1]).toEqual({ filter: 'unreplied', sort: 'recent', courseId: null });",
   "    expect(state.calls[1][1]).toEqual({ filter: 'unreplied', sort: 'recent', courseId: null });"),
  ("  const body = () => $('p.line-clamp-4, p.mt-2') as HTMLElement;",
   "  const body = () => $('p.line-clamp-3, p.mt-2') as HTMLElement;"),
  ("""  it('collapsed: paragraphs read as one run with no line break, still clamped to four lines', () => {
    overflow();
    card(review({ review: PARAS }));
    expect(body().className).toContain('line-clamp-4');""",
   """  it('collapsed: paragraphs read as one run with no line break, still clamped to three lines', () => {
    overflow();
    card(review({ review: PARAS }));
    expect(body().className).toContain('line-clamp-3');"""),
  ("""    expect(body().className).not.toContain('line-clamp-4');
    expect(body().textContent).toBe(PARAS);""",
   """    expect(body().className).not.toContain('line-clamp-3');
    expect(body().textContent).toBe(PARAS);"""),
  ("""    fireEvent.click(screen.getByRole('button', { name: 'Less' }));
    expect(body().className).toContain('line-clamp-4');""",
   """    fireEvent.click(screen.getByRole('button', { name: 'Less' }));
    expect(body().className).toContain('line-clamp-3');"""),
  ("""/* ───────── §3 summary line ───────── */

describe('Brief 189 §3 summary line', () => {
  it('reads "out of 10 · 9 reviews"', () => {
    open();
    expect(screen.getByText('out of 10 · 9 reviews')).toBeTruthy();
    expect(document.body.textContent).not.toContain('out of 10 - ');
  });
  it('reads "out of 10 · 1 review"', () => {
    state.result = result({}, 1);
    open();
    expect(screen.getByText('out of 10 · 1 review')).toBeTruthy();
  });
  it('reads "out of 10 · 0 reviews" with none', () => {
    state.result = result({ reviews: [] }, 0);
    open();
    expect(screen.getByText('out of 10 · 0 reviews')).toBeTruthy();
  });
});
""",
   """/* §3 summary line: superseded by Brief 191 §1.1 ("out of 10" over "{n} reviews · {name}");
   its three cases are covered by brief191.test.tsx §1. */
"""),
])
# 5 brief190
edit('src/test/brief190.test.tsx', [
  ("""  it('the third stat reads Last 30 days and keeps the server figure', async () => {
    open();
    const label = await screen.findByText('Last 30 days');
    expect(label.parentElement?.firstElementChild?.textContent).toBe('4');
    expect(screen.queryByText('This month')).toBeNull();
  });""",
   """  it('the third stat keeps the server figure and never reads This month', async () => {
    open();
    await waitFor(() => expect(document.querySelector('[data-reviews-stats]')).not.toBeNull());
    expect(document.querySelector('[data-reviews-stats]')!.children[2].firstElementChild?.textContent).toBe('4');
    expect(screen.queryByText('This month')).toBeNull();
  });"""),
  ("""describe('Brief 190 §3 exact score band labels', () => {
  it('shows all five labels in server order in a 40px one-line column', async () => {
    open();
    const names = ['9–10', '7–8.9', '5–6.9', '3–4.9', '0–2.9'];
    await screen.findByText(names[0]);
    const labels = names.map((name) => screen.getByText(name));
    for (let i = 0; i < labels.length - 1; i += 1) {
      expect(labels[i].compareDocumentPosition(labels[i + 1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    for (const label of labels) {
      expect(label.className).toContain('w-10');
      expect(label.className).toContain('whitespace-nowrap');
      expect(label.className).not.toContain('w-8');
    }
  });
});
""",
   """/* §3 score band labels: the Distribution component is removed by Brief 191 (the dots replace it). */
"""),
])
# 6 courseRatingConsistency
edit('src/test/courseRatingConsistency.test.ts', [
  ("      'src/pages/BusinessReviewsPage.tsx',\n    ].map(src);\n\n    for (const file of files) {\n      expect(file).toContain('courseSubScoreTone');",
   "      'src/components/business/reviews/ReviewCard.tsx',\n    ].map(src);\n\n    for (const file of files) {\n      expect(file).toContain('courseSubScoreTone');"),
])
# 7 proLabelCoverage
edit('src/test/proLabelCoverage.test.ts', [
  ('  "src/pages/BusinessReviewsPage.tsx",\n  "src/components/business/ClubWhatGolfersSay.tsx",',
   '  "src/components/business/reviews/ReviewCard.tsx",\n  "src/components/business/ClubWhatGolfersSay.tsx",'),
  ('export const DELEGATES: Record<string, string> = {\n',
   'export const DELEGATES: Record<string, string> = {\n  "src/pages/BusinessReviewsPage.tsx": "src/components/business/reviews/ReviewCard.tsx",\n'),
])
print('applied')
