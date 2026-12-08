# Brief 128 — Ben’s approved 13:17 corrections

Application corrections ran before the test edits. New button text and accessible names are sentence case; the existing caps appearance uses text-transform: uppercase and the signed-off tracking. BottomSheet restores the existing TITLE spread and keeps pw128-sheet-title. Existing long-video Publish/gear and schedule controls were not introduced by Brief 128 and stay frozen.

Approved: #1–8, #9 app only, #10, #12/#16 and their named completion-fact fixture, #18–24 with sentence-case entry names and both named cancel fixtures, #26–33. Rejected #11/#13/#14/#15/#17 and #25 selectors were not edited and now pass unchanged. No tests deleted; five names changed, listed below.

Affected command: `bun x vitest run $(cat .lovable/reports/brief128/affected-files.txt) --maxWorkers=2 --reporter=json --outputFile=.lovable/reports/brief128/affected-run2.json`. All 610 files pass 8,515/8,515, no failed or skipped tests. Test inventory is unchanged by these corrections: expected full 13,003/1,078 before and after; last full verified baseline 12,937/1,077. Brief 128’s initial 60 tests and six notification-ruling additions are the only baseline delta (+66/+1), disclosed in report.md.

## Per-file counts and exact changed cases

### src/features/post-v2/__tests__/postPhase3.test.ts: 9 → 9 runtime cases

**'draws the shared header, not a counter of its own'** → **'draws the hero and islands, not a counter of its own'**

Before (assertions quoted verbatim):

```tsx
{
    expect(SRC).toContain('<ComposerStepHeader step={1} total={1}');
  }
```

After:

```tsx
{
    expect(SRC).toContain('<WizardIslands');
    expect(SRC).toContain('<WizardHero');
    expect(SRC).not.toContain('<ComposerStepHeader');
  }
```

Why: Ben approved hero/islands presence instead of the retired header; all sibling, caption and content-gate assertions remain.

### src/test/brief23PostStrip.test.tsx: 11 → 11 runtime cases

**'shot chip ends before the badge'** → **'shot chip spans the bottom and the badge sits at the top right'**

Before (assertions quoted verbatim):

```tsx
{
    render(<Harness initial={three} onReorder={vi.fn()} courseName="Kingsbarns" />);
    expect(screen.getAllByTestId('shot-chip')[0].style.right).toBe('38px');
    expect(screen.getAllByTestId('strip-edit')[0].style.right).toBe('6px');
  }
```

After:

```tsx
{
    render(<Harness initial={three} onReorder={vi.fn()} courseName="Kingsbarns" />);
    expect(screen.getAllByTestId('shot-chip')[0].style.right).toBe('6px');
    expect(screen.getAllByTestId('strip-edit')[0].style.right).toBe('6px');
    expect(screen.getAllByTestId('strip-edit')[0].style.top).toBe('6px');
  }
```

**'shows with two items, above the hole line'** → **'shows exactly one hole line following the strip, without a reorder hint'**

Before (assertions quoted verbatim):

```tsx
{
    render(<GolfShotStrip media={[item('a'), item('b')]} tags={{ a: { hole: 2 } }} courseName="Kingsbarns" onTap={vi.fn()} onAdd={vi.fn()} />);
    const hint = screen.getByTestId('reorder-hint'), hole = screen.getByTestId('hole-line');
    expect(hint.compareDocumentPosition(hole) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(hole.style.paddingTop).toBe('6px');
  }
```

After:

```tsx
{
    render(<GolfShotStrip media={[item('a'), item('b')]} tags={{ a: { hole: 2 } }} courseName="Kingsbarns" onTap={vi.fn()} onAdd={vi.fn()} />);
    const hole = screen.getByTestId('hole-line');
    expect(screen.getAllByTestId('hole-line')).toHaveLength(1);
    expect(screen.queryByTestId('reorder-hint')).toBeNull();
    expect(screen.getAllByTestId('strip-tile')[0].compareDocumentPosition(hole) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  }
```

Why: Ben approved the complete SlideThumb mock, chip/pencil placement and one-line hint; drag and writer assertions remain unchanged.

### src/test/pf3aVideoComposerMounted.test.tsx: 1 → 1 runtime cases

**'switches long-video header and publish button to post mode and restores title and details after photo removal'**

Before (assertions quoted verbatim):

```tsx
{
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: vi.fn(() => 'blob:added-photo') });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: vi.fn() });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const view = render(<MemoryRouter><QueryClientProvider client={client}><StageComposer onClose={() => {}} /></QueryClientProvider></MemoryRouter>);
    await screen.findByText('New video', { exact: true });
    const primary = () => view.container.querySelector('[data-testid="share-sub"]')?.previousElementSibling;
    expect(primary()).toHaveTextContent('PUBLISH VIDEO');
    fireEvent.change(screen.getByRole('textbox', { name: 'Video title' }), { target: { value: 'Retained film title' } });
    fireEvent.click(screen.getByRole('button', { name: /^Description/ }));
    fireEvent.click(screen.getByRole('button', { name: '+ Add gear' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Gear' }), { target: { value: 'Retained driver' } });
    fireEvent.click(screen.getByRole('button', { name: 'ADD GEAR' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back to composer' }));

    const picker = view.container.querySelector('input[type="file"][hidden]');
    expect(picker).not.toBeNull();
    if (!picker) throw new Error('Composer file picker missing');
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await act(async () => { fireEvent.change(picker, { target: { files: [new File(['photo'], 'added.jpg', { type: 'image/jpeg' })] } }); });
    await screen.findByText('New post', { exact: true });
    expect(screen.queryByRole('textbox', { name: 'Video title' })).toBeNull();
    expect(screen.queryByText('PUBLISH VIDEO', { exact: true })).toBeNull();
    expect(primary()).toBeEnabled();
    // Translation mocks intentionally return ''; assert the mode and real
    // button, not invented translations or modified production defaults.
    fireEvent.click(screen.getByRole('button', { name: 'Photo 2' }));
    const mediaSheet = screen.getByRole('dialog', { name: '' });
    const removeButtons = within(mediaSheet).getAllByRole('button', { name: 'Remove' });
    const removePhoto = removeButtons[1];
    expect(removePhoto).toBeDefined();
    if (!removePhoto) throw new Error('Added photo removal missing');
    fireEvent.click(removePhoto);
    await waitFor(() => expect(screen.getByText('New video', { exact: true })).toBeInTheDocument());
    expect(primary()).toHaveTextContent('PUBLISH VIDEO');
    expect(screen.getByRole('textbox', { name: 'Video title' })).toHaveValue('Retained film title');
    expect(screen.getByRole('button', { name: /^Description/ })).toHaveTextContent('Original description');
    fireEvent.click(screen.getByRole('button', { name: /^Description/ }));
    const details = screen.getByRole('dialog', { name: 'Video Details' });
    expect(within(details).getByText('Retained driver', { exact: true })).toBeInTheDocument();
    expect(within(details).getByRole('button', { name: 'Gear in this video · 1' })).toHaveAttribute('data-filled', 'true');
    client.clear();
  }
```

After:

```tsx
{
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: vi.fn(() => 'blob:added-photo') });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: vi.fn() });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const view = render(<MemoryRouter><QueryClientProvider client={client}><StageComposer onClose={() => {}} /></QueryClientProvider></MemoryRouter>);
    await within(screen.getByTestId('composer-hero')).findByText('New video', { exact: true });
    const primary = () => view.container.querySelector('[data-testid="share-sub"]')?.previousElementSibling;
    expect(primary()).toHaveTextContent('PUBLISH VIDEO');
    fireEvent.change(screen.getByRole('textbox', { name: 'Video title' }), { target: { value: 'Retained film title' } });
    fireEvent.click(screen.getByRole('button', { name: /^Description/ }));
    fireEvent.click(screen.getByRole('button', { name: '+ Add gear' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Gear' }), { target: { value: 'Retained driver' } });
    fireEvent.click(screen.getByRole('button', { name: 'ADD GEAR' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back to composer' }));

    fireEvent.click(screen.getByRole('button', { name: 'Edit first slide' }));
    const editor = screen.getByRole('dialog', { name: '' });
    const add = within(editor).getAllByRole('button', { name: '' }).find(button => button.style.marginLeft === 'auto');
    if (!add) throw new Error('Editor Add button missing');
    const picker = view.container.querySelector('input[type="file"][hidden]');
    expect(picker).not.toBeNull();
    if (!picker) throw new Error('Composer file picker missing');
    fireEvent.click(add);
    await act(async () => { fireEvent.change(picker, { target: { files: [new File(['photo'], 'added.jpg', { type: 'image/jpeg' })] } }); });
    fireEvent.click(within(editor).getByRole('button', { name: 'Close' }));
    await within(screen.getByTestId('composer-hero')).findByText('New post', { exact: true });
    expect(screen.queryByRole('textbox', { name: 'Video title' })).toBeNull();
    expect(screen.queryByText('PUBLISH VIDEO', { exact: true })).toBeNull();
    expect(primary()).toBeEnabled();
    // Translation mocks intentionally return ''; assert the mode and real
    // button, not invented translations or modified production defaults.
    fireEvent.click(screen.getByRole('button', { name: 'Photo 2' }));
    const mediaSheet = screen.getByRole('dialog', { name: '' });
    const removeButtons = within(mediaSheet).getAllByRole('button', { name: 'Remove' });
    const removePhoto = removeButtons[1];
    expect(removePhoto).toBeDefined();
    if (!removePhoto) throw new Error('Added photo removal missing');
    fireEvent.click(removePhoto);
    await waitFor(() => expect(within(screen.getByTestId('composer-hero')).getByText('New video', { exact: true })).toBeInTheDocument());
    expect(primary()).toHaveTextContent('PUBLISH VIDEO');
    expect(screen.getByRole('textbox', { name: 'Video title' })).toHaveValue('Retained film title');
    expect(screen.getByRole('button', { name: /^Description/ })).toHaveTextContent('Original description');
    fireEvent.click(screen.getByRole('button', { name: /^Description/ }));
    const details = screen.getByRole('dialog', { name: 'Video Details' });
    expect(within(details).getByText('Retained driver', { exact: true })).toBeInTheDocument();
    expect(within(details).getByRole('button', { name: 'Gear in this video · 1' })).toHaveAttribute('data-filled', 'true');
    client.clear();
  }
```

Why: Ben approved hero-local names and entering the real editor before adding; its unnamed Add button is distinguished by the existing margin-left:auto style because the unchanged translation mock also leaves Edit unnamed. All title/gear/media-transition/publish assertions remain.

### src/test/postFlowScreens.test.tsx: 21 → 21 runtime cases

**'plain edit confirmation preserves auto-dismiss'** → **'edit-saved confirmation retains remote media and waits for Done'**

Before (assertions quoted verbatim):

```tsx
{vi.useFakeTimers();const done=vi.fn();mount(<PostSuccessV2 result={{kind:'published',postId:'edit'}} onDone={done}/>);await act(async()=>vi.advanceTimersByTime(2200));expect(done).toHaveBeenCalledTimes(1);}
```

After:

```tsx
{vi.useFakeTimers();const done=vi.fn();mount(<PostSuccessV2 result={{kind:'published',postId:'edit',isEdit:true,actorName:'Ben',mediaPreviews:[{id:'remote',type:'image',url:'/saved-edit.jpg'}]}} onDone={done}/>);await act(async()=>vi.advanceTimersByTime(2200));expect(done).not.toHaveBeenCalled();expect(document.querySelector('[data-testid="outcome-hero"] img')).toHaveAttribute('src','/saved-edit.jpg');fireEvent.click(screen.getByRole('button',{name:'Done'}));expect(done).toHaveBeenCalledTimes(1);}
```

**'unconfirmed hole tags do not render completion facts'**

Before (assertions quoted verbatim):

```tsx
{h.snapshot={phase:'complete',savedHoleTags:[],completedFiles:1};mount(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job',holeTags:[{courseId:'c',courseName:'Course',hole:7}]}} onDone={vi.fn()}/>);expect(document.querySelectorAll('.pf-fact')).toHaveLength(0);}
```

After:

```tsx
{h.snapshot={phase:'complete',savedHoleTags:[],completedFiles:1};mount(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job',holeTags:[{courseId:'c',courseName:'Course',hole:7}]}} onDone={vi.fn()}/>);expect(document.querySelectorAll('[data-outcome-fact]')).toHaveLength(0);}
```

**'confirmed hole write adds one completion fact'**

Before (assertions quoted verbatim):

```tsx
{h.snapshot={phase:'complete',savedHoleTags:[{itemId:'m',courseId:'c',hole:7}],completedFiles:1};mount(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job',holeTags:[{courseId:'c',courseName:'Course',hole:7}]}} onDone={vi.fn()}/>);expect(document.querySelectorAll('.pf-fact')).toHaveLength(1);}
```

After:

```tsx
{h.snapshot={phase:'complete',savedHoleTags:[{itemId:'m',courseId:'c',hole:7}],completedFiles:1};mount(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job',holeTags:[{courseId:'c',courseName:'Course',hole:7}]}} onDone={vi.fn()}/>);expect(document.querySelectorAll('[data-outcome-fact]')).toHaveLength(1);}
```

Why: Ben approved explicit edit-saved confirmation and both actual completion-fact selectors; no rejected uppercase selector edits were made.

### src/test/postOrReviewSheet.test.tsx: 15 → 15 runtime cases

**'renders a heading and Post then OR then Review, without a counter or NEXT'** → **'renders a heading and Review then Post, without OR, a counter or NEXT'**

Before (assertions quoted verbatim):

```tsx
{
    const { container } = mount();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Post or review');
    const boxes = [...container.querySelectorAll('section')];
    expect(boxes).toHaveLength(2);
    expect(boxes[0].querySelector('h2')).toHaveTextContent('Post something');
    expect(boxes[1].querySelector('h2')).toHaveTextContent('Review a golf course');
    expect(boxes[0].nextElementSibling).toHaveAttribute('aria-hidden', 'true');
    expect(boxes[0].nextElementSibling).toHaveTextContent('OR');
    expect(screen.queryByText(/Step \d of/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'NEXT' })).toBeNull();
    expect(screen.getByTestId('sheet')).toHaveAttribute('data-full-height', 'false');
  }
```

After:

```tsx
{
    const { container } = mount();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Post or review');
    const boxes = [...container.querySelectorAll('[data-entry-section]')];
    expect(boxes).toHaveLength(2);
    expect(boxes.map(box => box.getAttribute('data-entry-section'))).toEqual(['review', 'post']);
    expect(container.querySelector('.post-or-review-divider,.post-or-review-icon')).toBeNull();
    expect(screen.queryByText(/Step \d of/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'NEXT' })).toBeNull();
    expect(screen.getByTestId('sheet')).toHaveAttribute('data-full-height', 'false');
  }
```

**'%s clicks only its own input synchronously'**

Before (assertions quoted verbatim):

```tsx
{
    const { container } = mount();
    const inputs = [...container.querySelectorAll('input[type=file]')] as HTMLInputElement[];
    const clicks = inputs.map(input => vi.spyOn(input, 'click').mockImplementation(() => {}));
    fireEvent.click(screen.getByRole('button', { name: `Post from ${source}` }));
    const index = source === 'camera' ? 0 : 1;
    expect(clicks[index]).toHaveBeenCalledTimes(1);
    expect(clicks[1 - index]).not.toHaveBeenCalled();
    expect(inputs[index]).toHaveAttribute('accept', 'image/*,video/*');
    expect(inputs[0]).toHaveAttribute('capture', 'environment');
    expect(inputs[0].multiple).toBe(false);
    expect(inputs[1].multiple).toBe(true);
  }
```

After:

```tsx
{
    const { container } = mount();
    const inputs = [container.querySelector('input[capture="environment"]'), container.querySelector('input[type=file][multiple]')] as HTMLInputElement[];
    const clicks = inputs.map(input => vi.spyOn(input, 'click').mockImplementation(() => {}));
    fireEvent.click(screen.getByRole('button', { name: source === 'camera' ? 'Take photo or video' : 'Choose from library' }));
    const index = source === 'camera' ? 0 : 1;
    expect(clicks[index]).toHaveBeenCalledTimes(1);
    expect(clicks[1 - index]).not.toHaveBeenCalled();
    expect(inputs[index]).toHaveAttribute('accept', 'image/*,video/*');
    expect(inputs[0]).toHaveAttribute('capture', 'environment');
    expect(inputs[0].multiple).toBe(false);
    expect(inputs[1].multiple).toBe(true);
  }
```

**'%s files open the studio with original files and close the sheet'**

Before (assertions quoted verbatim):

```tsx
{
    const { container } = mount('/amateur');
    const input = container.querySelectorAll('input')[source === 'camera' ? 0 : 1];
    const file = new File(['photo'], 'golf.jpg', { type: 'image/jpeg' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(h.track).toHaveBeenCalledWith('composer_post_source', { source, count: 1 });
    expect(h.begin).toHaveBeenCalledWith('/amateur');
    expect(h.openPost).toHaveBeenCalledWith({ media: [file], returnPath: '/amateur' });
    expect(h.begin.mock.invocationCallOrder[0]).toBeLessThan(h.openPost.mock.invocationCallOrder[0]);
    expect(screen.queryByTestId('sheet')).toBeNull();
    expect(input).toHaveValue('');
  }
```

After:

```tsx
{
    const { container } = mount('/amateur');
    const input = container.querySelector(source === 'camera' ? 'input[capture="environment"]' : 'input[type=file][multiple]');
    if (!input) throw new Error('Source input missing');
    const file = new File(['photo'], 'golf.jpg', { type: 'image/jpeg' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(h.track).toHaveBeenCalledWith('composer_post_source', { source, count: 1 });
    expect(h.begin).toHaveBeenCalledWith('/amateur');
    expect(h.openPost).toHaveBeenCalledWith({ media: [file], returnPath: '/amateur' });
    expect(h.begin.mock.invocationCallOrder[0]).toBeLessThan(h.openPost.mock.invocationCallOrder[0]);
    expect(screen.queryByTestId('sheet')).toBeNull();
    expect(input).toHaveValue('');
  }
```

**'%s cancel leaves the sheet open without a handoff'**

Before (assertions quoted verbatim):

```tsx
{
    const { container } = mount();
    fireEvent.change(container.querySelectorAll('input')[source === 'camera' ? 0 : 1], { target: { files: [] } });
    expect(h.openPost).not.toHaveBeenCalled();
    expect(h.begin).not.toHaveBeenCalled();
    expect(h.track).not.toHaveBeenCalled();
    expect(screen.getByTestId('sheet')).toBeInTheDocument();
  }
```

After:

```tsx
{
    const { container } = mount();
    const input = container.querySelector(source === 'camera' ? 'input[capture="environment"]' : 'input[type=file][multiple]');
    if (!input) throw new Error('Source input missing');
    fireEvent.change(input, { target: { files: [] } });
    expect(h.openPost).not.toHaveBeenCalled();
    expect(h.begin).not.toHaveBeenCalled();
    expect(h.track).not.toHaveBeenCalled();
    expect(screen.getByTestId('sheet')).toBeInTheDocument();
  }
```

**'keeps the existing ten-media cap'**

Before (assertions quoted verbatim):

```tsx
{
    const { container } = mount();
    const files = Array.from({ length: 12 }, (_, i) => new File(['x'], `${i}.jpg`, { type: 'image/jpeg' }));
    fireEvent.change(container.querySelectorAll('input')[1], { target: { files } });
    expect(h.openPost).toHaveBeenCalledWith({ media: files.slice(0, 10), returnPath: undefined });
    expect(h.track).toHaveBeenCalledWith('composer_post_source', { source: 'library', count: 10 });
  }
```

After:

```tsx
{
    const { container } = mount();
    const files = Array.from({ length: 12 }, (_, i) => new File(['x'], `${i}.jpg`, { type: 'image/jpeg' }));
    const input = container.querySelector('input[type=file][multiple]');
    if (!input) throw new Error('Library input missing');
    fireEvent.change(input, { target: { files } });
    expect(h.openPost).toHaveBeenCalledWith({ media: files.slice(0, 10), returnPath: undefined });
    expect(h.track).toHaveBeenCalledWith('composer_post_source', { source: 'library', count: 10 });
  }
```

**'no suggestions leaves search as the last review control'**

Before (assertions quoted verbatim):

```tsx
{
    const { container } = mount();
    const box = container.querySelectorAll('section')[1];
    expect(box.querySelectorAll('button')).toHaveLength(1);
    expect(box.lastElementChild).toHaveClass('post-or-review-search');
  }
```

After:

```tsx
{
    const { container } = mount();
    const box = container.querySelector('[data-entry-section="review"]');
    if (!box) throw new Error('Review section missing');
    expect(box.querySelectorAll('button')).toHaveLength(1);
    expect(box.lastElementChild).toHaveClass('post-or-review-search');
  }
```

Why: Ben approved review-first structure, capture/multiple-based input ownership including the two cancel fixtures, and sentence-case buttons; activation, analytics, ten-file cap, file identity and close-first handoff assertions remain.

### src/test/postUploadCoverCorrections.test.tsx: 6 → 6 runtime cases

**'custom 19.75s choice replaces only the first tile and is the only pressed extracted frame'**

Before (assertions quoted verbatim):

```tsx
{
    const view = render(<VideoCoverChapters item={item} details={emptyVideoDetails()} description="" long={false} onChange={() => {}} onFrame={() => {}} onCover={() => {}} />);
    const frames = [...view.container.querySelectorAll('.vc-frame')];
    expect(frames).toHaveLength(4);
    expect(frames.map(frame => frame.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false']);
    await waitFor(() => expect(frames[0].querySelector('img')?.getAttribute('src')).toBe('/frame-19.75.jpg'));
    expect(poster).toHaveBeenCalledWith('v:cover:19.75', '/video.mp4', 19.75);
    expect(frames.map(frame => frame.getAttribute('aria-label'))).toEqual(['Cover frame at 19.8 seconds', 'Cover frame at 7.3 seconds', 'Cover frame at 12.6 seconds', 'Cover frame at 17.8 seconds']);
  }
```

After:

```tsx
{
    const view = render(<VideoCoverChapters item={item} details={emptyVideoDetails()} description="" long={false} onChange={() => {}} onFrame={() => {}} onCover={() => {}} />);
    const frames = [...view.container.querySelectorAll('.vc-frame')];
    expect(frames).toHaveLength(5);
    expect(frames.map(frame => frame.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false', 'false', 'false']);
    await waitFor(() => expect(frames[0].querySelector('img')?.getAttribute('src')).toBe('/frame-19.75.jpg'));
    expect(poster).toHaveBeenCalledWith('v:cover:19.75', '/video.mp4', 19.75);
    expect(frames.map(frame => frame.getAttribute('aria-label'))).toEqual(['Cover frame at 19.8 seconds', 'Cover frame at 7.3 seconds', 'Cover frame at 12.6 seconds', 'Cover frame at 17.8 seconds', 'Cover frame at 20.6 seconds']);
  }
```

Why: Ben approved the fifth visible cover suggestion while preserving the custom first frame, seeking and helper expectations.

### src/test/postWithErrorSurface.test.ts: 9 → 9 runtime cases

**'submit failure still resolves the post, reports diagnostics and omits success names'**

Before (assertions quoted verbatim):

```tsx
{
    h.insert.mockResolvedValue({ error: failure });
    const result = await submit();
    expect(result).toMatchObject({ kind: 'published', postId: 'post-1', playedWithNames: [] });
    expectFailure('create', 3);
  }
```

After:

```tsx
{
    h.insert.mockResolvedValue({ error: failure });
    const result = await submit();
    expect(result).toMatchObject({ kind: 'published', postId: 'post-1', taggedNames: [] });
    expectFailure('create', 3);
  }
```

**'media submit failure still starts uploading and omits unsaved names'**

Before (assertions quoted verbatim):

```tsx
{
    h.insert.mockResolvedValue({ error: failure });
    const result = await submit([{ id: 'image', type: 'image', frame: 'original', previewUrl: '/photo.jpg' }]);
    expect(result).toMatchObject({ kind: 'uploading', postId: 'post-1', playedWithNames: [] });
    expect(h.upload).toHaveBeenCalledOnce(); expectFailure('create', 3);
  }
```

After:

```tsx
{
    h.insert.mockResolvedValue({ error: failure });
    const result = await submit([{ id: 'image', type: 'image', frame: 'original', previewUrl: '/photo.jpg' }]);
    expect(result).toMatchObject({ kind: 'uploading', postId: 'post-1', taggedNames: [] });
    expect(h.upload).toHaveBeenCalledOnce(); expectFailure('create', 3);
  }
```

**'successful submit preserves saved names without a toast or failure event'**

Before (assertions quoted verbatim):

```tsx
{
    expect(await submit()).toMatchObject({ postId: 'post-1', playedWithNames: ['Thomas', 'Danny', 'Mike'] });
    expect(h.toast).not.toHaveBeenCalled(); expect(h.track).not.toHaveBeenCalled();
  }
```

After:

```tsx
{
    expect(await submit()).toMatchObject({ postId: 'post-1', taggedNames: ['Thomas', 'Danny', 'Mike'] });
    expect(h.toast).not.toHaveBeenCalled(); expect(h.track).not.toHaveBeenCalled();
  }
```

Why: Ben approved the three taggedNames shapes, complete availableActors fixture and matching PostTaggedSection onToggle mock; the shared PlayedWithSection mock and all toast/diagnostic/upload/departure assertions remain unchanged.

### src/test/postWizard128.test.tsx: 60 → 66 runtime cases

**'actor chips select only available actors and disappear with a single actor'**

Before (assertions quoted verbatim):

```tsx
{
    const select=vi.fn();const {rerender,container}=render(<ComposerSharing {...sharingProps} onActor={select}/>);fireEvent.click(screen.getByRole('button',{name:'Shop'}));expect(select).toHaveBeenCalledWith(actors[1]);rerender(<ComposerSharing {...sharingProps} actors={[actors[0]]}/>);expect(container.querySelector('.pw-actors')).toBeNull();
  }
```

After:

```tsx
{
    const select=vi.fn();const {rerender,container}=render(<ComposerSharing {...sharingProps} onActor={select}/>);const business=container.querySelector('.pw-actors button[aria-pressed="false"]');expect(business).not.toBeNull();if(!business)throw new Error('Business actor missing');fireEvent.click(business);expect(select).toHaveBeenCalledWith(actors[1]);rerender(<ComposerSharing {...sharingProps} actors={[actors[0]]}/>);expect(container.querySelector('.pw-actors')).toBeNull();
  }
```

**'edit save keeps remote media and View post callback'**

Before (assertions quoted verbatim):

```tsx
{
    const view=vi.fn();const {baseElement}=render(<PostSuccessV2 result={{...result,isEdit:true}} onDone={()=>{}} onViewPost={view}/>);expect(baseElement.querySelector('[data-testid=outcome-hero] img')).toHaveAttribute('src','/saved.jpg');fireEvent.click(screen.getByRole('button',{name:'VIEW POST'}));expect(view).toHaveBeenCalledTimes(1);
  }
```

After:

```tsx
{
    const view=vi.fn();const {baseElement}=render(<PostSuccessV2 result={{...result,isEdit:true}} onDone={()=>{}} onViewPost={view}/>);expect(baseElement.querySelector('[data-testid=outcome-hero] img')).toHaveAttribute('src','/saved.jpg');const button=screen.getByRole('button',{name:'View post'});expect(getComputedStyle(button).textTransform).toBe('uppercase');fireEvent.click(button);expect(view).toHaveBeenCalledTimes(1);
  }
```

**'scheduled outcome keeps both scheduled/done callbacks'**

Before (assertions quoted verbatim):

```tsx
{
    const scheduled=vi.fn(),done=vi.fn();render(<PostSuccessV2 result={{...result,kind:'scheduled',scheduledAt:'2026-12-09T17:00:00Z'}} onDone={done} onOpenScheduled={scheduled}/>);fireEvent.click(screen.getByRole('button',{name:'VIEW SCHEDULED'}));expect(scheduled).toHaveBeenCalledTimes(1);fireEvent.click(screen.getByRole('button',{name:'DONE'}));expect(done).toHaveBeenCalledTimes(1);
  }
```

After:

```tsx
{
    const scheduled=vi.fn(),done=vi.fn();render(<PostSuccessV2 result={{...result,kind:'scheduled',scheduledAt:'2026-12-09T17:00:00Z'}} onDone={done} onOpenScheduled={scheduled}/>);const view=screen.getByRole('button',{name:'View scheduled'}),finish=screen.getByRole('button',{name:'Done'});expect(getComputedStyle(view).textTransform).toBe('uppercase');expect(getComputedStyle(finish).textTransform).toBe('uppercase');fireEvent.click(view);expect(scheduled).toHaveBeenCalledTimes(1);fireEvent.click(finish);expect(done).toHaveBeenCalledTimes(1);
  }
```

**'uploading progress reads the controller and Keep using retains the handover'**

Before (assertions quoted verbatim):

```tsx
{
    h.snapshot={phase:'running',stage:'uploading',overallProgress:86,bytesUploaded:11000000,bytesTotal:15000000,completedFiles:0,currentItemId:'one'} as UploadJobSnapshot;
    const done=vi.fn();render(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={done}/>);expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','86');fireEvent.click(screen.getByRole('button',{name:'KEEP USING THE APP'}));expect(done).toHaveBeenCalledTimes(1);
  }
```

After:

```tsx
{
    h.snapshot={phase:'running',stage:'uploading',overallProgress:86,bytesUploaded:11000000,bytesTotal:15000000,completedFiles:0,currentItemId:'one'} as UploadJobSnapshot;
    const done=vi.fn();render(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={done}/>);expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow','86');const button=screen.getByRole('button',{name:'Keep using the app'});expect(getComputedStyle(button).textTransform).toBe('uppercase');fireEvent.click(button);expect(done).toHaveBeenCalledTimes(1);
  }
```

**'failed outcome neither closes on backdrop nor renders a tap-close hint'**

Before (assertions quoted verbatim):

```tsx
{
    h.snapshot={phase:'failed',completedFiles:0} as UploadJobSnapshot;const done=vi.fn();const {baseElement}=render(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={done}/>);expect(baseElement.querySelector('.pw-outcome-hint')).toBeNull();fireEvent.click(screen.getByRole('dialog'));expect(done).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'DONE'}));expect(done).toHaveBeenCalledTimes(1);
  }
```

After:

```tsx
{
    h.snapshot={phase:'failed',completedFiles:0} as UploadJobSnapshot;const done=vi.fn();const {baseElement}=render(<PostSuccessV2 result={{...result,kind:'uploading',jobId:'job'}} onDone={done}/>);expect(baseElement.querySelector('.pw-outcome-hint')).toBeNull();fireEvent.click(screen.getByRole('dialog'));expect(done).not.toHaveBeenCalled();const button=screen.getByRole('button',{name:'Done'});expect(getComputedStyle(button).textTransform).toBe('uppercase');fireEvent.click(button);expect(done).toHaveBeenCalledTimes(1);
  }
```

Why: Ben approved the structural actor selector and requires computed text-transform checks with sentence-case accessible names; actual global CSS is loaded for those checks, with no mock changes or new cases.

## No silent fixture rewrites
Complete SlideThumb exports are retained via importOriginal; only default stays stubbed. PostTaggedSection duplicates the already-used add-person onToggle fixture, and availableActors completes the existing identity fixture. Every react-i18next mock remains unchanged and includes initReactI18next. The postOrReviewSheet cancellation assertions still require no studio handoff, no begin, no analytics and an open sheet. The unconfirmed completion-fact case still asserts zero, now against the real data-outcome-fact marker.
