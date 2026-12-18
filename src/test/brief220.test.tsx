/** Brief 220: the Tag people sheet (tag_people_mock.html) and the posting
 * screen (posting_screen_mock.html). Structure and the brief's own English
 * copy only; no network. */
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import type { SubmitResult } from '@/features/post-v2/hooks/usePostSubmit';
import type { UploadJobSnapshot } from '@/features/post-v2/lib/postUploadController';
import type { WithCandidate } from '@/features/post-v2/lib/golfPostRules';

const h = vi.hoisted(() => ({ snapshot: null as unknown, share: vi.fn() }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/features/post-v2/lib/postUploadController', () => ({ startPostUpload: vi.fn(), getJobSnapshot: () => h.snapshot, subscribeToJob: () => () => {} }));
vi.mock('@/components/clubhouse/hooks/useClubhouseShare', () => ({ useClubhouseShare: () => ({ handleShare: h.share }) }));
vi.mock('@/features/post-v2/components/golf/PostPreview', () => ({ PostPreview: () => null, buildDraftFeedPost: () => ({}) }));
vi.mock('@/hooks/useMedianStatusBar', () => ({ setStatusBarStyleColor: vi.fn() }));
vi.mock('@/lib/routeChrome', () => ({ applyRouteChrome: vi.fn() }));

import { PostTaggedSection, toldWhenItPosts } from '@/features/post-v2/components/golf/PostTaggedSection';
import { TAG_SHEET_TOP, TAP_SLOP_PX } from '@/features/post-v2/components/golf/TagPeopleSheet';
import { SHEET_SWIPE_CLOSE_PX } from '@/features/post-v2/components/BottomSheet';
import PostSuccessV2, { OutcomeStrip } from '@/features/post-v2/components/PostSuccessV2';
import { cardNames, outcomeFacts, postingHeadline, preparingLine, scheduledHeadline, scheduledLine, toldLine, uploadFailureCopy, uploadingLine } from '@/features/post-v2/lib/wizardOutcome';
import { outcomeTileSize, wizardTileSize } from '@/features/post-v2/lib/wizardTileRules';
import { MAX_PLAYED_WITH } from '@/features/post-v2/lib/golfPostRules';

const person = (id: string, name: string, extra: Partial<WithCandidate> = {}): WithCandidate => ({ id, name, avatarUrl: null, sameRound: false, lastInteraction: '2026-12-01', username: id, homeClub: null, ...extra });
const SIMON = person('simon', 'Simon Savage', { homeClub: 'Sundridge Park' });
const MATT = person('matt', 'Matt Grice');
const JULIAN = person('julian', 'Julian Backhouse');
const CYPHA = person('cypha', 'Cypha Golf');
const crowd = Array.from({ length: 8 }, (_, i) => person(`p${i}`, `Player${i} Smith`));

function Harness({ initial = [], suggestions = [SIMON, MATT, JULIAN, CYPHA], search = async () => [] as WithCandidate[], onActive, ...rest }: { initial?: WithCandidate[]; suggestions?: WithCandidate[]; search?: (q: string) => Promise<WithCandidate[]>; onActive?: (a: boolean) => void } & Partial<React.ComponentProps<typeof PostTaggedSection>>) {
  const [tagged, setTagged] = useState(initial);
  return <PostTaggedSection suggestions={suggestions} tagged={tagged} search={search} selfId="me" onActiveChange={onActive}
    onToggle={p => setTagged(cur => cur.some(x => x.id === p.id) ? cur.filter(x => x.id !== p.id) : [...cur, p])} {...rest} />;
}
const openSheet = () => { fireEvent.click(screen.getByTestId('tagged-open')); return screen.getByTestId('tag-people-sheet'); };
const sheet = () => screen.queryByTestId('tag-people-sheet');
const row = (id: string) => document.querySelector(`[data-tag-row="${id}"]`) as HTMLElement;
const chip = (id: string) => document.querySelector(`[data-tag-chip="${id}"]`);
const field = () => within(screen.getByTestId('tag-people-sheet')).getByRole('textbox') as HTMLInputElement;
/** A finger: lands at (x, y), lifts dy px lower, then the browser's click. */
/* jsdom has no PointerEvent, so a pointer event made by fireEvent drops its
   coordinates; a MouseEvent of the same name carries them. */
const pointer = (el: Element, type: 'pointerdown' | 'pointerup', clientX: number, clientY: number) => { act(() => { el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY })); }); };
const press = (el: HTMLElement, dy = 0, between?: () => void) => {
  pointer(el, 'pointerdown', 100, 200);
  between?.();
  pointer(el, 'pointerup', 100, 200 + dy);
  fireEvent.click(el);
};

beforeEach(() => { h.snapshot = null; h.share.mockClear(); Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: vi.fn(() => 'blob:owned') }); Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: vi.fn() }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Brief 220 A: the Tag people sheet', () => {
  it('at rest the search field is a button and the page holds no input or dropdown', () => {
    render(<Harness />);
    const opener = screen.getByTestId('tagged-open');
    expect(opener.tagName).toBe('BUTTON');
    expect(opener.classList.contains('pw-field')).toBe(true);
    expect(opener.textContent).toBe('Tag someone else');
    expect(screen.getByTestId('post-tagged').querySelector('input')).toBeNull();
    expect(sheet()).toBeNull();
  });
  it('the opener opens the sheet, titled "Tag people", with the count line and one Done', () => {
    render(<Harness initial={[SIMON]} />);
    const el = openSheet();
    expect(el.querySelector('.pw-tag-title')?.textContent).toBe('Tag people');
    expect(el.querySelector('.pw-tag-sub')?.textContent).toBe('1 of 8 · they’re told when it posts');
    expect(within(el).getAllByText('Done')).toHaveLength(1);
    expect(el.closest('[data-sheet-canon]')?.classList.contains('pw-tag-sheet')).toBe(true);
    expect((el.closest('[data-sheet-canon]') as HTMLElement).style.height).toContain(`${TAG_SHEET_TOP}px`);
    expect(TAG_SHEET_TOP).toBe(56);
  });
  it('the field is focused when the sheet opens', async () => {
    render(<Harness />);
    openSheet();
    await waitFor(() => expect(document.activeElement).toBe(field()));
  });
  it('a tap toggles a row and the chips and the faces row behind update at once', () => {
    render(<Harness />);
    openSheet();
    expect(screen.getByTestId('tag-label').textContent).toBe('Played with you lately');
    press(row('simon'));
    expect(row('simon').getAttribute('aria-pressed')).toBe('true');
    expect(chip('simon')?.textContent).toContain('Simon');
    expect(document.querySelector('[data-tag-person="simon"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(sheet()).not.toBeNull();
    press(row('simon'));
    expect(row('simon').getAttribute('aria-pressed')).toBe('false');
    expect(chip('simon')).toBeNull();
  });
  it('a pointer that moves more than 8px toggles nothing and keeps the sheet open', () => {
    render(<Harness />);
    openSheet();
    expect(TAP_SLOP_PX).toBe(8);
    press(row('simon'), 9);
    expect(row('simon').getAttribute('aria-pressed')).toBe('false');
    expect(sheet()).not.toBeNull();
    press(row('simon'), 8);
    expect(row('simon').getAttribute('aria-pressed')).toBe('true');
  });
  it('a press during which the list scrolled toggles nothing and keeps the sheet open', () => {
    render(<Harness />);
    openSheet();
    const list = screen.getByTestId('tag-list');
    press(row('simon'), 0, () => { list.scrollTop = 40; fireEvent.scroll(list); });
    expect(row('simon').getAttribute('aria-pressed')).toBe('false');
    expect(sheet()).not.toBeNull();
  });
  it('there is no pointer-up selection: a pointer-up alone tags nobody', () => {
    render(<Harness />);
    openSheet();
    pointer(row('simon'), 'pointerup', 100, 200);
    expect(row('simon').getAttribute('aria-pressed')).toBe('false');
  });
  it('the list scrolling blurs the field', async () => {
    render(<Harness />);
    openSheet();
    await waitFor(() => expect(document.activeElement).toBe(field()));
    fireEvent.scroll(screen.getByTestId('tag-list'));
    expect(document.activeElement).not.toBe(field());
    expect(sheet()).not.toBeNull();
  });
  it('Done closes it and clears the query', () => {
    render(<Harness />);
    openSheet();
    fireEvent.change(field(), { target: { value: 'Matt' } });
    fireEvent.click(screen.getByTestId('tag-sheet-done'));
    expect(sheet()).toBeNull();
    openSheet();
    expect(field().value).toBe('');
  });
  it('a swipe down from the header closes it; a shorter one and one inside the list do not', () => {
    render(<Harness />);
    const surface = () => screen.getByTestId('tag-people-sheet').closest('[data-sheet-canon]') as HTMLElement;
    const swipe = (from: HTMLElement, dy: number) => { pointer(from, 'pointerdown', 100, 100); pointer(surface(), 'pointerup', 100, 100 + dy); };
    openSheet();
    swipe(document.querySelector('.pw-tag-head') as HTMLElement, SHEET_SWIPE_CLOSE_PX - 1);
    expect(sheet()).not.toBeNull();
    swipe(screen.getByTestId('tag-list'), 300);
    expect(sheet()).not.toBeNull();
    swipe(document.querySelector('.pw-tag-head') as HTMLElement, SHEET_SWIPE_CLOSE_PX);
    expect(sheet()).toBeNull();
  });
  it('a tap on the dimmed page above the sheet closes it', () => {
    render(<Harness />);
    openSheet();
    fireEvent.click(document.querySelector('[data-sheet-backdrop]') as HTMLElement);
    expect(sheet()).toBeNull();
  });
  it('Escape closes it', () => {
    render(<Harness />);
    openSheet();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(sheet()).toBeNull();
  });
  it('× on a chip untags', () => {
    render(<Harness initial={[SIMON, MATT]} />);
    openSheet();
    fireEvent.click(chip('simon')!.querySelector('button')!);
    expect(chip('simon')).toBeNull();
    expect(chip('matt')).not.toBeNull();
    expect(row('simon').getAttribute('aria-pressed')).toBe('false');
    expect(sheet()).not.toBeNull();
  });
  it('8 tagged shows the note and disables untagged rows; tagged rows can still be unticked', () => {
    expect(MAX_PLAYED_WITH).toBe(8);
    render(<Harness initial={crowd} suggestions={[...crowd, SIMON]} />);
    openSheet();
    expect(screen.getByTestId('tag-limit').textContent).toBe('8 is the most you can tag. Untick someone to add another.');
    expect(row('simon').getAttribute('aria-disabled')).toBe('true');
    expect(row('simon').hasAttribute('data-off')).toBe(true);
    press(row('simon'));
    expect(chip('simon')).toBeNull();
    press(row('p0'));
    expect(chip('p0')).toBeNull();
    expect(screen.queryByTestId('tag-limit')).toBeNull();
    press(row('simon'));
    expect(chip('simon')).not.toBeNull();
  });
  it('searching shows three bone rows, then the results with their count', async () => {
    let finish: (rows: WithCandidate[]) => void = () => {};
    const search = vi.fn(() => new Promise<WithCandidate[]>(resolve => { finish = resolve; }));
    render(<Harness search={search} />);
    openSheet();
    fireEvent.change(field(), { target: { value: 'Matt' } });
    expect(screen.getByTestId('tag-label').textContent).toBe('Searching');
    expect(document.querySelectorAll('[data-tag-bone]')).toHaveLength(3);
    expect(document.querySelectorAll('[data-tag-row]')).toHaveLength(0);
    await waitFor(() => expect(search).toHaveBeenCalledWith('Matt'));
    await act(async () => { finish([MATT, person('ms', 'Matthew Shanny'), person('me', 'Me Myself')]); });
    expect(document.querySelectorAll('[data-tag-bone]')).toHaveLength(0);
    expect(screen.getByTestId('tag-label').textContent).toBe('2 golfers');
    expect(row('me')).toBeNull();
  });
  it('no match shows the copy with what was searched', async () => {
    render(<Harness search={async () => []} />);
    openSheet();
    fireEvent.change(field(), { target: { value: 'Haverford' } });
    await waitFor(() => expect(screen.getByTestId('tag-empty')).toBeTruthy());
    expect(screen.getByTestId('tag-empty').textContent).toBe('No golfers match “Haverford”Try their first name or @username.');
    expect(screen.queryByTestId('tag-label')).toBeNull();
  });
  it('the sheet reports itself open, and both composers hide the KeyboardDonePill and share footer for that long', () => {
    const active = vi.fn();
    render(<Harness onActive={active} />);
    expect(active).toHaveBeenLastCalledWith(false);
    openSheet();
    expect(active).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByTestId('tag-sheet-done'));
    expect(active).toHaveBeenLastCalledWith(false);
    for (const file of ['src/features/post-v2/StageComposer.tsx', 'src/features/review-v2/ReviewComposerV2.tsx']) {
      const src = readFileSync(file, 'utf8');
      expect(src).toContain('onActiveChange={setWithActive}');
      expect(src).toContain('{!withActive && <KeyboardDonePill {...keyboard} />}');
      expect(src.match(/<KeyboardDonePill/g)).toHaveLength(1);
    }
    expect(readFileSync('src/features/post-v2/StageComposer.tsx', 'utf8')).toContain('{!withActive && <ShareFooter');
  });
  it('the review composer shows the "Played with" title and no post sub line or told line', () => {
    render(<Harness initial={[SIMON]} kicker="Played with" context="review" placeholder="Add someone you played with" />);
    expect(screen.getByTestId('tagged-open').textContent).toBe('Add someone you played with');
    expect(screen.queryByTestId('tagged-told')).toBeNull();
    const el = openSheet();
    expect(el.querySelector('.pw-tag-title')?.textContent).toBe('Played with');
    expect(el.querySelector('.pw-tag-sub')).toBeNull();
    expect(readFileSync('src/features/review-v2/ReviewComposerV2.tsx', 'utf8')).toContain('context="review"');
  });
  it('T8: the composer says who is told when it posts', () => {
    render(<Harness initial={[SIMON, MATT, JULIAN]} />);
    expect(screen.getByTestId('tagged-told').textContent).toBe('Simon, Matt and Julian are told when it posts.');
    expect(toldWhenItPosts(['Simon Savage'])).toBe('Simon is told when it posts.');
    expect(toldWhenItPosts([])).toBeNull();
  });
  it('caption offers stay on the composer page', () => {
    render(<Harness mentioned={[CYPHA]} />);
    const offer = document.querySelector('[data-offer="cypha"]') as HTMLElement;
    expect(offer.textContent).toContain('is in your caption');
    fireEvent.click(offer);
    expect(document.querySelector('[data-offer="cypha"]')).toBeNull();
    expect(document.querySelector('[data-tag-person="cypha"]')?.getAttribute('aria-pressed')).toBe('true');
  });
});

type Preview = NonNullable<SubmitResult['mediaPreviews']>[number];
const shot = (id: string, type: Preview['type'] = 'video'): Preview => ({ id, type, url: `/${id}.jpg`, naturalWidth: 900, naturalHeight: 1600, duration: type === 'video' ? 13 : null });
const people = [SIMON, MATT, JULIAN, CYPHA].map(p => ({ id: p.id, name: p.name, avatarUrl: null }));
const submitted = (extra: Partial<SubmitResult> = {}): SubmitResult => ({
  kind: 'uploading', postId: 'post', jobId: 'job', actorId: 'me', actorName: 'Me', visibility: 'anyone',
  caption: 'When it’s wet on course, it’s practice time!', courseName: 'Sundridge Park Golf Club (East Course)',
  taggedNames: people.map(p => p.name), taggedPeople: people, mediaPreviews: [shot('a'), shot('b'), shot('c')], ...extra,
});
const snap = (extra: Partial<UploadJobSnapshot> = {}): UploadJobSnapshot => ({ jobId: 'job', postId: 'post', phase: 'uploading', totalFiles: 3, completedFiles: 1, failedFiles: 0, overallProgress: 38, stage: 'uploading', bytesUploaded: 21_000_000, bytesTotal: 46_000_000, currentItemId: 'b', itemProgress: { a: 100, b: 46 }, ...extra } as UploadJobSnapshot);
const tile = (id: string) => screen.getAllByTestId('outcome-tile').find(t => t.dataset.mediaId === id)!;
const page = (result: SubmitResult, snapshot: UploadJobSnapshot | null = null) => { h.snapshot = snapshot; return render(<PostSuccessV2 result={result} onDone={vi.fn()} onViewPost={vi.fn()} onOpenScheduled={vi.fn()} />); };
const buttons = () => [...document.querySelectorAll('.pw-outcome-buttons button')].map(b => b.textContent);
const fact = (label: string) => document.querySelector(`[data-outcome-fact="${label}"]`) as HTMLElement | null;
const title = () => document.querySelector('.pw-outcome-title')?.textContent;

describe('Brief 220 B: the posting screen', () => {
  it('several shots are 150x232 tiles; one shot keeps the wizard size', () => {
    expect(outcomeTileSize(shot('a'), 3)).toEqual({ width: 150, height: 232 });
    expect(outcomeTileSize(shot('a'), 1)).toEqual(wizardTileSize(shot('a'), 1));
    render(<OutcomeStrip result={submitted()} snapshot={snap()} mode="uploading" />);
    expect(tile('a').style.width).toBe('150px');
    expect(tile('a').style.height).toBe('232px');
  });
  it('uploading: done is ticked, the uploading tile has the spinner and its own bar from itemProgress, waiting is dimmed', () => {
    render(<OutcomeStrip result={submitted()} snapshot={snap()} mode="uploading" />);
    expect(tile('a').dataset.state).toBe('done');
    expect(tile('a').querySelector('.pw-outcome-ok')).not.toBeNull();
    expect(tile('b').dataset.state).toBe('uploading');
    expect(tile('b').querySelector('.pw-outcome-spin')).not.toBeNull();
    expect((tile('b').querySelector('.pw-outcome-bar > i') as HTMLElement).style.width).toBe('46%');
    expect(tile('c').dataset.state).toBe('waiting');
    expect(tile('c').querySelector('.pw-outcome-bar, .pw-outcome-ok, .pw-outcome-spin')).toBeNull();
    expect(screen.getAllByTestId('outcome-tile-bar')).toHaveLength(1);
    expect(tile('a').querySelector('.pw-strip-duration')).not.toBeNull();
  });
  it('the tile bar follows its own shot, not the overall figure', () => {
    render(<OutcomeStrip result={submitted()} snapshot={snap({ overallProgress: 90, itemProgress: { a: 100, b: 12 } })} mode="uploading" />);
    expect((tile('b').querySelector('.pw-outcome-bar > i') as HTMLElement).style.width).toBe('12%');
  });
  it('publishing: every tile is ticked; failed: done ticked, the stopped shot marked, the rest dimmed; live: no marks', () => {
    const { unmount } = render(<OutcomeStrip result={submitted()} snapshot={snap({ stage: 'publishing', completedFiles: 2 })} mode="uploading" />);
    expect(screen.getAllByTestId('outcome-tile').map(t => t.dataset.state)).toEqual(['done', 'done', 'done']);
    unmount();
    const failed = render(<OutcomeStrip result={submitted()} snapshot={snap({ phase: 'failed' })} mode="failed" />);
    expect(screen.getAllByTestId('outcome-tile').map(t => t.dataset.state)).toEqual(['done', 'failed', 'waiting']);
    expect(tile('b').querySelector('.pw-outcome-bad')).not.toBeNull();
    failed.unmount();
    render(<OutcomeStrip result={submitted({ kind: 'published' })} snapshot={null} mode="live" />);
    expect(document.querySelector('.pw-outcome-ok, .pw-outcome-spin, .pw-outcome-bad, .pw-outcome-bar')).toBeNull();
  });
  it('the controller exposes each shot\'s progress on the snapshot', () => {
    const src = readFileSync('src/features/post-v2/lib/postUploadController.ts', 'utf8');
    expect(src).toContain('itemProgress?: Record<string, number>;');
    expect(src).toContain('job.snapshot.itemProgress = { ...job.perFile };');
  });
  it('each headline matches the counts', () => {
    const v = { type: 'video' as const }, p = { type: 'image' as const };
    expect(postingHeadline([v, v, v])).toBe('Posting your 3 videos');
    expect(postingHeadline([p, p])).toBe('Posting your 2 photos');
    expect(postingHeadline([v, p, p, v])).toBe('Posting your 4 shots');
    expect(postingHeadline([v])).toBe('Posting your video');
    expect(postingHeadline([p])).toBe('Posting your photo');
    expect(preparingLine([v, v])).toBe('Getting your videos ready');
    expect(preparingLine([p, p])).toBe('Getting your photos ready');
    page(submitted(), snap());
    expect(title()).toBe('Posting your 3 videos');
    expect(document.querySelector('.pw-outcome-kicker')?.textContent).toBe('Posting');
  });
  it('uploading names the shot in progress, its megabytes and the percent', () => {
    page(submitted(), snap());
    expect(screen.getByTestId('outcome-stage').firstElementChild?.textContent).toBe('Video 2 of 3 · 21 of 46 MB');
    expect(screen.getByTestId('outcome-percent').textContent).toBe('38%');
    expect(document.querySelector('.pw-outcome-progress')?.getAttribute('aria-valuenow')).toBe('38');
    expect(document.querySelector('.pw-outcome-body')?.textContent).toBe('Keep using the app. It finishes in the background and we’ll tell you when it’s live.');
    expect(buttons()).toEqual(['Keep using the app']);
  });
  it('preparing shows no percent and a soft bar in place of 0%', () => {
    page(submitted(), snap({ stage: 'preparing', overallProgress: 0, completedFiles: 0, currentItemId: undefined, itemProgress: {}, bytesUploaded: 0, bytesTotal: 0 }));
    expect(screen.getByTestId('outcome-stage').firstElementChild?.textContent).toBe('Getting your videos ready');
    expect(screen.getByTestId('outcome-percent').textContent).toBe('');
    const bar = document.querySelector('.pw-outcome-progress') as HTMLElement;
    expect(bar.hasAttribute('data-preparing')).toBe(true);
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(title()).toBe('Posting your 3 videos');
  });
  it('publishing reads "Nearly there" with a full bar', () => {
    page(submitted(), snap({ stage: 'publishing', overallProgress: 97, completedFiles: 3 }));
    expect(title()).toBe('Nearly there');
    expect(screen.getByTestId('outcome-stage').firstElementChild?.textContent).toBe('Publishing your post');
    expect(screen.getByTestId('outcome-percent').textContent).toBe('100%');
    expect((document.querySelector('.pw-outcome-progress > div') as HTMLElement).style.width).toBe('100%');
    expect(screen.getAllByTestId('outcome-tile').every(t => t.dataset.state === 'done')).toBe(true);
  });
  it('the card rows are built from the submit result, with the first three tagged faces', () => {
    page(submitted(), snap());
    const card = screen.getByTestId('outcome-card');
    expect(card.querySelector('.pw-outcome-cardk')?.textContent).toBe('Going up');
    expect(card.querySelector('.pw-outcome-caption')?.textContent).toBe('When it’s wet on course, it’s practice time!');
    expect([...card.querySelectorAll('[data-outcome-fact]')].map(r => r.getAttribute('data-outcome-fact'))).toEqual(['Course', 'Tagged', 'Who can see it']);
    expect(fact('Course')?.querySelector('b')?.textContent).toBe('Sundridge Park (East Course)');
    expect(fact('Tagged')?.querySelector('b')?.textContent).toBe('Simon, Matt, Julian and 1 more');
    expect(fact('Tagged')?.querySelector('small')?.textContent).toBe('Told when it’s live');
    expect([...fact('Tagged')!.querySelectorAll('[data-outcome-face]')].map(f => f.getAttribute('data-outcome-face'))).toEqual(['simon', 'matt', 'julian']);
    expect(fact('Who can see it')?.querySelector('b')?.textContent).toBe('Everyone');
  });
  it('rows only show when they have a value', () => {
    expect(outcomeFacts({ kind: 'uploading', postId: 'p', visibility: 'anyone' }, false, true).map(r => r.label)).toEqual(['Who can see it']);
    page({ kind: 'uploading', postId: 'p', jobId: 'job', mediaPreviews: [shot('a')] }, snap({ totalFiles: 1 }));
    expect(screen.queryByTestId('outcome-card')).toBeNull();
  });
  it('a restricted audience never claims anyone is told', () => {
    const rows = outcomeFacts(submitted({ visibility: 'followers' }), false, true);
    expect(rows.find(r => r.label === 'Tagged')?.sub).toBeUndefined();
    expect(toldLine(submitted({ kind: 'published', visibility: 'followers' }))).toBeNull();
  });
  it('live: "Your post is live", who was told, the Notified row, and View post then Share', () => {
    page(submitted({ kind: 'published', jobId: undefined, holeTags: [{ courseId: 'c', courseName: 'C', hole: 7, itemId: 'a' }], round: { gross: 81, toPar: 9 } }));
    expect(document.querySelector('.pw-outcome-kicker')?.textContent).toBe('Live');
    expect(document.querySelector('.pw-outcome-dot')?.getAttribute('data-tone')).toBe('live');
    expect(title()).toBe('Your post is live');
    expect(screen.getByTestId('outcome-told').textContent).toBe('Simon, Matt, Julian and 1 more have been told.');
    const card = screen.getByTestId('outcome-card');
    expect(card.querySelector('.pw-outcome-cardk')?.textContent).toBe('Posted');
    expect([...card.querySelectorAll('[data-outcome-fact]')].map(r => r.getAttribute('data-outcome-fact'))).toEqual(['Course', 'Hole pages', 'Notified', 'Round', 'Who can see it']);
    expect(fact('Notified')?.querySelector('small')?.textContent).toBe('Tagged');
    expect(fact('Notified')?.querySelectorAll('[data-outcome-face]')).toHaveLength(3);
    expect(buttons()).toEqual(['View post', 'Share']);
    expect(document.querySelector('.pw-outcome-buttons button')?.classList.contains('pw-pill-outline')).toBe(false);
    expect(document.querySelector('.pw-outcome-hint')?.textContent).toBe('TAP ANYWHERE ELSE TO CLOSE');
    fireEvent.click(screen.getByText('Share'));
    expect(h.share).toHaveBeenCalledTimes(1);
  });
  it('the live line stops at three names, then "and N more", from the card rows\' helper', () => {
    const told = (names: string[], mentionNames: string[] = []) => toldLine(submitted({ kind: 'published', taggedNames: names, mentionNames }));
    const eight = ['Simon Savage', 'Matt Ward', 'Julian Roe', 'Cypha Lee', 'Ann Day', 'Bo Fox', 'Cy Gil', 'Di Hay'];
    expect(told(eight.slice(0, 1))).toBe('Simon has been told.');
    expect(told(eight.slice(0, 2))).toBe('Simon and Matt have been told.');
    expect(told(eight.slice(0, 3))).toBe('Simon, Matt and Julian have been told.');
    expect(told(eight.slice(0, 4))).toBe('Simon, Matt, Julian and 1 more have been told.');
    expect(told(eight)).toBe('Simon, Matt, Julian and 5 more have been told.');
    expect(told(eight)).toBe(`${cardNames(eight)} have been told.`);
    expect(told(eight.slice(0, 3), ['Cypha Lee', 'Simon Savage'])).toBe('Simon, Matt, Julian and 1 more have been told.');
  });
  it('one person has been told; edits keep "Saved"', () => {
    expect(toldLine(submitted({ kind: 'published', taggedNames: ['Simon Savage'] }))).toBe('Simon has been told.');
    page(submitted({ kind: 'published', jobId: undefined, isEdit: true }));
    expect(title()).toBe('Saved');
    expect(screen.queryByTestId('outcome-told')).toBeNull();
    expect(buttons()).toEqual(['View post', 'Done']);
  });
  it('failed: says which shot stopped, shows no card and one Done', () => {
    expect(uploadFailureCopy('image', 0, 4)).toBe('Photo 1 of 4 stopped uploading, so nothing was published and nobody was told.');
    page(submitted(), snap({ phase: 'failed' }));
    expect(document.querySelector('.pw-outcome-kicker')?.textContent).toBe('Upload failed');
    expect(document.querySelector('.pw-outcome-dot')?.getAttribute('data-tone')).toBe('failed');
    expect(title()).toBe('Your post didn’t go up');
    expect(document.querySelector('.pw-outcome-body')?.textContent).toBe('Video 2 of 3 stopped uploading, so nothing was published and nobody was told.');
    expect(screen.queryByTestId('outcome-card')).toBeNull();
    expect(buttons()).toEqual(['Done']);
    expect(document.querySelector('.pw-outcome-hint')).toBeNull();
  });
  it('scheduled: the card with the "Going up" kicker, See scheduled (outline) then Done (solid)', () => {
    const onOpenScheduled = vi.fn();
    h.snapshot = null;
    render(<PostSuccessV2 result={submitted({ kind: 'scheduled', jobId: undefined, isScheduled: true, scheduledAt: new Date(Date.now() + 11 * 3600_000).toISOString() })} onDone={vi.fn()} onViewPost={vi.fn()} onOpenScheduled={onOpenScheduled} />);
    expect(document.querySelector('.pw-outcome-kicker')?.textContent).toBe('Scheduled');
    const card = screen.getByTestId('outcome-card');
    expect(card.querySelector('.pw-outcome-cardk')?.textContent).toBe('Going up');
    expect(fact('Tagged')?.querySelector('small')?.textContent).toBe('Told when it’s live');
    expect(buttons()).toEqual(['See scheduled', 'Done']);
    const [see, done] = [...document.querySelectorAll('.pw-outcome-buttons button')];
    expect(see.classList.contains('pw-pill-outline')).toBe(true);
    expect(done.classList.contains('pw-pill-outline')).toBe(false);
    fireEvent.click(see);
    expect(onOpenScheduled).toHaveBeenCalledTimes(1);
    expect(title()).toMatch(/^Goes live at \d{2}:\d{2} (today|tomorrow)$/);
    expect(screen.getByTestId('outcome-countdown').textContent).toBe('In 11 hours 0 minutes.');
    expect(document.querySelector('.pw-outcome-hint')).not.toBeNull();
  });
  it('the scheduled headline names today, tomorrow, or the day beyond tomorrow', () => {
    const now = new Date(2026, 11, 18, 19, 50);
    expect(scheduledHeadline(new Date(2026, 11, 18, 21, 15), now)).toBe('Goes live at 21:15 today');
    expect(scheduledHeadline(new Date(2026, 11, 19, 7, 30), now)).toBe('Goes live at 07:30 tomorrow');
    expect(scheduledHeadline(new Date(2026, 11, 21, 7, 30), now)).toBe('Goes live at 07:30 on Mon 21 Dec');
  });
  it('the scheduled line drops 0 hours and uses singular for 1 hour and 1 minute', () => {
    const now = new Date(2026, 11, 18, 19, 50);
    const at = (minutes: number) => new Date(now.getTime() + minutes * 60_000);
    expect(scheduledLine(at(11 * 60 + 40), now)).toBe('In 11 hours 40 minutes.');
    expect(scheduledLine(at(45), now)).toBe('In 45 minutes.');
    expect(scheduledLine(at(1), now)).toBe('In 1 minute.');
    expect(scheduledLine(at(61), now)).toBe('In 1 hour 1 minute.');
    expect(scheduledLine(at(120), now)).toBe('In 2 hours 0 minutes.');
  });
  it('one shot reads "Uploading your video" with megabytes, or "Uploading your photo" with none', () => {
    expect(uploadingLine('video', 0, 1)).toBe('Uploading your video');
    expect(uploadingLine('image', 0, 1)).toBe('Uploading your photo');
    expect(uploadingLine('video', 1, 3)).toBe('Video 2 of 3');
    expect(uploadingLine('image', 0, 2)).toBe('Photo 1 of 2');
    const one = page(submitted({ mediaPreviews: [shot('a')] }), snap({ totalFiles: 1, completedFiles: 0, currentItemId: 'a', itemProgress: { a: 46 } }));
    expect(screen.getByTestId('outcome-stage').firstElementChild?.textContent).toBe('Uploading your video · 21 of 46 MB');
    one.unmount();
    page(submitted({ mediaPreviews: [shot('a', 'image')] }), snap({ totalFiles: 1, completedFiles: 0, currentItemId: 'a', itemProgress: { a: 46 } }));
    expect(screen.getByTestId('outcome-stage').firstElementChild?.textContent).toBe('Uploading your photo');
  });
  it('one shot that stops is "The video stopped uploading", never "Video 1 of 1"', () => {
    expect(uploadFailureCopy('video', 0, 1)).toBe('The video stopped uploading, so nothing was published and nobody was told.');
    expect(uploadFailureCopy('image', 0, 1)).toBe('The photo stopped uploading, so nothing was published and nobody was told.');
  });
  it('the Tagged and Notified rows name at most three people, then "and N more", on one line', () => {
    const eight = ['Simon Savage', 'Matt Ward', 'Julian Roe', 'Cypha Lee', 'Ann Day', 'Bo Fox', 'Cy Gil', 'Di Hay'];
    expect(cardNames(eight)).toBe('Simon, Matt, Julian and 5 more');
    expect(cardNames(eight.slice(0, 4))).toBe('Simon, Matt, Julian and 1 more');
    expect(cardNames(eight.slice(0, 3))).toBe('Simon, Matt, Julian');
    expect(cardNames(eight.slice(0, 1))).toBe('Simon');
    expect(outcomeFacts(submitted({ taggedNames: eight }), false, true).find(r => r.label === 'Tagged')?.value).toBe('Simon, Matt, Julian and 5 more');
    const live = outcomeFacts(submitted({ kind: 'published', taggedNames: eight }));
    expect(live.find(r => r.label === 'Notified')?.value).toBe('Simon, Matt, Julian and 5 more');
    expect(live.find(r => r.label === 'Notified')?.faces).toHaveLength(3);
    expect(outcomeFacts(submitted({ kind: 'published', isEdit: true, taggedNames: eight })).find(r => r.label === 'Tagged')?.value).toBe('Simon, Matt, Julian and 5 more');
    const css = readFileSync('src/styles/post-wizard128.css', 'utf8');
    expect(css).toContain('.pw-outcome-fact[data-outcome-fact="Tagged"] .pw-outcome-fact-main>b,.pw-outcome-fact[data-outcome-fact="Notified"] .pw-outcome-fact-main>b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}');
  });
  it('the new styles use weights 400 to 700 only, never change size on press, and still the soft bar under reduced motion', () => {
    const css = readFileSync('src/styles/post-wizard128.css', 'utf8');
    const added = css.slice(css.indexOf('/* Brief 220 (posting_screen_mock.html)'));
    expect(added.length).toBeGreaterThan(1000);
    expect([...added.matchAll(/font-weight:(\d+)/g)].every(m => [400, 500, 600, 700].includes(Number(m[1])))).toBe(true);
    expect(added).not.toMatch(/scale\(/);
    expect(added).toMatch(/@keyframes pw-outcome-soft\{from\{opacity:[^}]+\}to\{opacity:[^}]+\}\}/);
    expect(added).toContain('@media(prefers-reduced-motion:reduce){.pw-outcome-progress[data-preparing]>div{animation:none}}');
    expect(added).toContain('.pw-outcome-bar{position:absolute;left:10px;right:10px;bottom:10px;height:4px;');
    expect(css).toContain('.pw-outcome-progress{margin-top:16px;height:6px;');
    expect(css).toContain('.pw-card.pw-outcome-facts{margin:16px 0 0;padding:0 14px;background:#131317;');
  });
});
