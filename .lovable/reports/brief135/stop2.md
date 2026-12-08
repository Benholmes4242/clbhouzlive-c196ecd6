# Brief 135 — STOP 2 (affected rerun after Ben's ruling on fd4ff5ccbc)

Applied: ruling 1 (`useContext(QueryClientContext)`, prefetch skipped without a client); ruling 2 (mock line plus the old-sheet rewrites); ruling 3(a); the three Brief 135 authorised edits; and the new `postReviewPicker135.test.tsx` (11 tests). Ruling 4 chip width needed no change: chips are `display:block` flex items with `min-width:0` in a centred `justify-content:center` row, so each is as wide as its name, capped at `calc(50% - 4px)` with two chips or 100% with one.

## Affected rerun: 27 files, 447/459 passed, 12 failed

The same 12 tests as STOP 1 finding 1 (navSq1 2, navTourLiveLabel 3, postReviewTab 1, roundsGateNav 6), now failing one hook further down:

`Error: No QueryClient set, use QueryClientProvider to set one at Module.useProfileData (src/hooks/useProfileData.ts:8:23) at GlobalBottomNavigation (src/components/GlobalBottomNavigation.tsx:171:35)`

Cause, in the app: the prefetch also reads the member's id through `useProfileData()`, which calls `useQueryClient()` itself. The approved fix removed only the nav's own `useQueryClient` call.

**Proposed app fix, no test edit:** take the id from `useSupabaseSession().user?.id` (the profile id is the auth user id; see useProfileData.ts:23-30) instead of `useProfileData()` in the nav, keeping the `QueryClientContext` guard. No other failures.

## Test edits made (old assertions quoted)

### src/test/postOrReviewSheet.test.tsx
Old:
```
vi.mock('@/components/ui/sheetHistory', () => ({ afterSheetHistorySettled: (fn: () => void) => { h.settled(fn); } }));
```
New:
```
vi.mock('@/components/ui/sheetHistory', () => ({ afterSheetHistorySettled: (fn: () => void) => { h.settled(fn); }, pushSheetEntry: () => null, releaseSheetEntry: () => {} }));
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
  it('renders a heading and Review then Post, without OR, a counter or NEXT', () => {
    const { container } = mount();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Post or review');
    const boxes = [...container.querySelectorAll('[data-entry-section]')];
    expect(boxes).toHaveLength(2);
    expect(boxes.map(box => box.getAttribute('data-entry-section'))).toEqual(['review', 'post']);
    expect(container.querySelector('.post-or-review-divider,.post-or-review-icon')).toBeNull();
```
New:
```
  it('renders a heading and Review then Post, without OR, a counter or NEXT', () => {
    mount();
    expect(screen.getByRole('dialog', { name: 'Post or review' })).toBeInTheDocument();
    const boxes = [...document.querySelectorAll('[data-tile]')];
    expect(boxes).toHaveLength(2);
    expect(boxes.map(box => box.getAttribute('data-tile'))).toEqual(['review', 'post']);
    expect(document.querySelector('.post-or-review-divider,.post-or-review-icon')).toBeNull();
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    expect(screen.getByTestId('sheet')).toHaveAttribute('data-full-height', 'false');
  });
```
New:
```
    expect(screen.queryByTestId('sheet')).toBeNull();
  });
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    const { container } = mount();
    const inputs = [container.querySelector('input[capture="environment"]'), container.querySelector('input[type=file][multiple]')] as HTMLInputElement[];
    const clicks = inputs.map(input => vi.spyOn(input, 'click').mockImplementation(() => {}));
    fireEvent.click(screen.getByRole('button', { name: source === 'camera' ? 'Take photo or video' : 'Choose from library' }));
```
New:
```
    mount();
    const inputs = [document.querySelector('input[capture="environment"]'), document.querySelector('input[type=file][multiple]')] as HTMLInputElement[];
    const clicks = inputs.map(input => vi.spyOn(input, 'click').mockImplementation(() => {}));
    fireEvent.click(screen.getByRole('button', { name: source === 'camera' ? 'Camera' : 'Library' }));
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
  it.each(['camera', 'library'] as const)('%s files open the studio with original files and close the sheet', source => {
    const { container } = mount('/amateur');
    const input = container.querySelector(
```
New:
```
  it.each(['camera', 'library'] as const)('%s files open the studio with original files and close the sheet', async source => {
    mount('/amateur');
    const input = document.querySelector(
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    expect(h.begin.mock.invocationCallOrder[0]).toBeLessThan(h.openPost.mock.invocationCallOrder[0]);
    expect(screen.queryByTestId('sheet')).toBeNull();
```
New:
```
    expect(h.begin.mock.invocationCallOrder[0]).toBeLessThan(h.openPost.mock.invocationCallOrder[0]);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    const { container } = mount();
    const input = container.querySelector(source === 'camera' ? 'input[capture="environment"]' : 'input[type=file][multiple]');
    if (!input) throw new Error('Source input missing');
    fireEvent.change(input, { target: { files: [] } });
```
New:
```
    mount();
    const input = document.querySelector(source === 'camera' ? 'input[capture="environment"]' : 'input[type=file][multiple]');
    if (!input) throw new Error('Source input missing');
    fireEvent.change(input, { target: { files: [] } });
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    expect(h.track).not.toHaveBeenCalled();
    expect(screen.getByTestId('sheet')).toBeInTheDocument();
```
New:
```
    expect(h.track).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Post or review' })).toBeInTheDocument();
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    const { container } = mount();
    const files = Array.from({ length: 12 }, (_, i) => new File(['x'], `${i}.jpg`, { type: 'image/jpeg' }));
    const input = container.querySelector('input[type=file][multiple]');
```
New:
```
    mount();
    const files = Array.from({ length: 12 }, (_, i) => new File(['x'], `${i}.jpg`, { type: 'image/jpeg' }));
    const input = document.querySelector('input[type=file][multiple]');
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    fireEvent.click(screen.getByRole('button', { name: 'Find a course to review' }));
    expect(screen.getByTestId('picker')).toBeInTheDocument();
    expect(h.picker.userId).toBe('member');
    fireEvent.click(screen.getByRole('button', { name: 'pick' }));
    expect(screen.queryByTestId('sheet')).toBeNull();
```
New:
```
    fireEvent.click(screen.getByRole('button', { name: 'Find a course' }));
    expect(screen.getByTestId('picker')).toBeInTheDocument();
    expect(h.picker.userId).toBe('member');
    fireEvent.click(screen.getByRole('button', { name: 'pick' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    const row = screen.getByRole('button', { name: /Club Course/ });
    expect(row.querySelectorAll('button')).toHaveLength(0);
    fireEvent.click(row);
    expect(h.track).toHaveBeenCalledWith('composer_course_source', { source: 'suggested', reason: 'club' });
    expect(screen.queryByTestId('sheet')).toBeNull();
```
New:
```
    const row = screen.getByRole('button', { name: /Club Course/ });
    expect(row.querySelectorAll('button')).toHaveLength(0);
    fireEvent.click(row);
    expect(h.track).toHaveBeenCalledWith('composer_course_source', { source: 'suggested', reason: 'club' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
```

### src/test/postOrReviewSheet.test.tsx
Old:
```
    const { container } = mount();
    const box = container.querySelector('[data-entry-section="review"]');
    if (!box) throw new Error('Review section missing');
    expect(box.querySelectorAll('button')).toHaveLength(1);
    expect(box.lastElementChild).toHaveClass('post-or-review-search');
```
New:
```
    mount();
    const box = document.querySelector('[data-tile="review"]');
    if (!box) throw new Error('Review section missing');
    expect(box.querySelectorAll('button')).toHaveLength(1);
    expect(box.lastElementChild).toHaveClass('prp-actions');
```

### src/test/postWizard128.test.tsx
Old:
```
    const { container } = render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect([...container.querySelectorAll('[data-entry-section]')].map(el => el.getAttribute('data-entry-section'))).toEqual(['review', 'post']);
    const inputs = container.querySelectorAll('input[type=file]'); expect(inputs).toHaveLength(2);
    for (const input of inputs) expect(input.closest('button')).not.toBeNull();
    expect(container.querySelector('input[multiple]')).not.toBeNull(); expect(container.querySelector('input[capture=environment]')).not.toBeNull();
    expect(container.querySelector('.post-or-review-divider,.post-or-review-icon')).toBeNull();
```
New:
```
    render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect([...document.querySelectorAll('[data-tile]')].map(el => el.getAttribute('data-tile'))).toEqual(['review', 'post']);
    const inputs = document.querySelectorAll('input[type=file]'); expect(inputs).toHaveLength(2);
    for (const input of inputs) expect(input.closest('button')).not.toBeNull();
    expect(document.querySelector('input[multiple]')).not.toBeNull(); expect(document.querySelector('input[capture=environment]')).not.toBeNull();
    expect(document.querySelector('.post-or-review-divider,.post-or-review-icon')).toBeNull();
```

### src/test/postWizard128.test.tsx
Old:
```
    const { container } = render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect(container.querySelectorAll('.post-or-review-suggestion')).toHaveLength(2);
    expect(container.querySelectorAll('.post-or-review-pill')).toHaveLength(2);
    fireEvent.click(container.querySelectorAll('.post-or-review-suggestion')[0]);
```
New:
```
    render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect(document.querySelectorAll('.prp-chip')).toHaveLength(2);
    expect(document.querySelectorAll('.prp-chips')).toHaveLength(1);
    fireEvent.click(document.querySelectorAll('.prp-chip')[0]);
```

### src/test/postWizard128.test.tsx
Old:
```
    const { container } = render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect(container.querySelector('.post-or-review-suggestions')).toBeNull();
```
New:
```
    render(<MemoryRouter><ComposerFlowSheet open onClose={() => {}}/></MemoryRouter>);
    expect(document.querySelector('[data-tile="review"]')).not.toBeNull();
    expect(document.querySelector('.prp-chips')).toBeNull();
```

### src/test/postReviewTab.test.tsx
Old:
```
  it('renders POST, the arrows and REVIEW in order with cap-trimmed words and ink-cropped arrows', () => {
    const { container } = render(<PostReviewMark color="#F7931E" />);
    const rows = [...container.querySelectorAll('[data-post-review-row]')].map((el) => el.getAttribute('data-post-review-row'));
    expect(rows).toEqual(['post', 'arrows', 'review']);
    const svg = container.querySelector('svg');
    if (!svg) throw new Error('Missing arrows svg');
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('height')).toBe('11.9');
    expect(svg.getAttribute('viewBox')).toBe('0 1.8 24 20.4');
    expect(svg.getAttribute('stroke-width')).toBe('2.4');
    expect(svg.querySelectorAll('path')[0].getAttribute('d')).toBe('M8 7H20M16 3l4 4-4 4');
    expect(svg.querySelectorAll('path')[1].getAttribute('d')).toBe('M16 17H4M8 13l-4 4 4 4');
```
New:
```
  it('renders POST, the camera and REVIEW in order with cap-trimmed words', () => {
    const { container } = render(<PostReviewMark color="#F7931E" />);
    const rows = [...container.querySelectorAll('[data-post-review-row]')].map((el) => el.getAttribute('data-post-review-row'));
    expect(rows).toEqual(['post', 'camera', 'review']);
    const svg = container.querySelector('svg');
    if (!svg) throw new Error('Missing camera svg');
    expect(svg.getAttribute('data-post-review-row')).toBe('camera');
    expect(svg.getAttribute('width')).toBe('15');
    expect(svg.getAttribute('height')).toBe('15');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('stroke-width')).toBe('2.2');
```

### src/test/postReviewTab.test.tsx
Old:
```
    expect(document.querySelector('[data-composer-flow-sheet]')).toBeNull();
    fireEvent.click(button);
    expect(document.querySelector('[data-composer-flow-sheet]')).not.toBeNull();
```
New:
```
    expect(document.querySelector('[data-composer-flow-sheet]')).toBeNull();
    fireEvent.click(button);
    // Brief 135: the tap now opens the picker (ComposerFlowSheet stays mocked).
    expect(document.querySelector('[data-composer-flow-sheet]')).not.toBeNull();
```

### src/test/wizardFixes134.test.tsx
Old:
```
    ['src/features/composer-flow/ComposerFlowSheet.tsx', 'pw134-sheet'],

```
New:
```

```

No SQL, migrations or feed_config. Shards not run.
