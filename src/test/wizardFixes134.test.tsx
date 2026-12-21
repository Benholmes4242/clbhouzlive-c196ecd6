/** Brief 134 — review and post wizard fixes. Structure only; copy is read
 * from rules or source where the brief names it, never through t(). */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const h = vi.hoisted(() => ({ actor: { type: 'personal', id: 'me', name: 'Me' }, submit: vi.fn(), reset: vi.fn(), setCourses: vi.fn(), dirty: true, media: [{ id: 'photo', type: 'image', previewUrl: '/photo.jpg', frame: 'original' }] as Array<Record<string, unknown>> }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/hooks/useProfileData', () => ({ useProfileData: () => ({ profile: { id: 'me' } }) }));
vi.mock('@/features/post-v2/hooks/useComposerActor', () => ({ useComposerActor: () => ({ activeActor: h.actor, selectActor: vi.fn(), applyDraftActor: vi.fn() }) }));
vi.mock('@/features/post-v2/hooks/usePostSubmit', () => ({ usePostSubmit: () => ({ submit: h.submit, submitting: false }) }));
vi.mock('@/features/post-v2/hooks/useStageComposer', () => ({ MAX_MEDIA: 10, useStageComposer: () => ({
  state: { media: h.media, caption: 'New post', courses: [], course: null, activeIndex: 0, scheduledAt: null, dirty: h.dirty },
  addFiles: vi.fn(), removeAt: vi.fn(), reorder: vi.fn(), setActiveIndex: vi.fn(), updateActive: vi.fn(), setCaption: vi.fn(), setCourse: vi.fn(), setCourses: h.setCourses, setScheduledAt: vi.fn(), restoreDraft: vi.fn(), hydrate: vi.fn(), reset: h.reset,
}) }));
vi.mock('@/features/post-v2/hooks/useDrafts', () => ({ useDrafts: () => ({ drafts: [], save: vi.fn(), remove: vi.fn() }) }));
vi.mock('@/hooks/useEditablePost', () => ({ useEditablePost: () => ({ data: null, isFetched: false }) }));
vi.mock('@/hooks/gam/useCourseHoleAnalysis', () => ({ useCourseHoleAnalysis: () => ({ data: null }) }));
vi.mock('@/features/post-v2/lib/golfPostReads', () => ({ fetchRecentCourses: async () => [], fetchPlayedWithSuggestions: async () => [], firstCaptureDay: async () => null, findRoundCourse: async () => null, searchMembers: async () => [] }));
vi.mock('@/features/post-v2/lib/postUploadController', () => ({ startPostUpload: vi.fn() }));
vi.mock('@/features/post-v2/lib/videoPoster', () => ({ getCachedPoster: () => '/poster.jpg', extractPoster: async () => '/poster.jpg' }));
vi.mock('@/hooks/useMedianStatusBar', () => ({ setStatusBarStyleColor: vi.fn() }));
vi.mock('@/lib/routeChrome', () => ({ applyRouteChrome: vi.fn() }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/features/composer-flow/components/ComposerStepHeader', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/CaptionField', () => ({ default: () => null }));
vi.mock('@/features/post-v2/components/BottomSheet', () => ({ default: ({ open, title, children, surfaceClassName, fullHeight }: { open: boolean; title?: string; children: React.ReactNode; surfaceClassName?: string; fullHeight?: boolean }) => open ? <div data-testid="sheet" data-title={title} className={surfaceClassName} data-full={String(!!fullHeight)}>{children}</div> : null }));
vi.mock('@/features/post-v2/components/golf/PostPreview', () => ({ PostPreview: ({ open }: { open: boolean }) => open ? <div data-testid="preview-open" /> : null, buildDraftFeedPost: () => ({}) }));
vi.mock('@/features/post-v2/components/PostSuccessV2', () => ({ default: () => null }));
vi.mock('@/hooks/top100/useTop100Config', () => ({ useTop100Config: () => ({ subscoreMinRatings: 3 }) }));
vi.mock('@/features/composer-flow/hooks/useReviewCourseSearch', () => ({
  useReviewCourseIdle: () => ({ data: undefined, isError: false, isLoading: true }),
  useReviewCourseResults: () => ({ data: undefined, isError: false, isSuccess: false, term: '' }),
}));

import StageComposer from '@/features/post-v2/StageComposer';
import ReviewCourseSearchSheet from '@/features/composer-flow/ReviewCourseSearchSheet';
import { GolfShotStrip } from '@/features/post-v2/components/golf/GolfPostSections';
import { WizardHero } from '@/features/post-v2/components/WizardChrome';
import { PostTaggedSection } from '@/features/post-v2/components/golf/PostTaggedSection';
import { MentionsComposerInput } from '@/components/mentions/MentionsComposerInput';
import MediaStageV2 from '@/features/post-v2/components/MediaStageV2';
import { notifiedNames, shareSubLine, type WithCandidate } from '@/features/post-v2/lib/golfPostRules';
import { sameDayLead, WIZARD_STRIP_HINT, wizardShotHint } from '@/features/post-v2/lib/wizardPresentation';
import type { StageMediaItem } from '@/features/post-v2/hooks/useStageComposer';

const media = (id: string, type: 'image' | 'video' = 'image'): StageMediaItem => ({ id, type, previewUrl: `/${id}.jpg`, frame: 'original', duration: type === 'video' ? 74 : undefined } as StageMediaItem);
const person = (id: string, sameRound = false): WithCandidate => ({ id, name: `First${id} Last${id}`, avatarUrl: null, sameRound, lastInteraction: '' } as WithCandidate);
const src = (p: string) => readFileSync(p, 'utf8');

beforeEach(() => { h.dirty = true; h.media = [{ id: 'photo', type: 'image', previewUrl: '/photo.jpg', frame: 'original' }]; });
afterEach(cleanup);

describe('Brief 134 §1 review search opens at full height', () => {
  it('reserves the capped height with skeleton rows before the lists resolve, and the field is enabled', () => {
    render(<ReviewCourseSearchSheet open userId="me" onClose={() => {}} onPick={() => {}} />);
    expect(screen.getByTestId('sheet')).toHaveAttribute('data-full', 'true');
    expect(screen.getByTestId('review-course-search')).toHaveAttribute('data-reserved', 'true');
    expect(document.querySelectorAll('[data-skeleton=true]')).toHaveLength(3);
    expect(screen.getAllByTestId('rcs-skeleton-row').length).toBeGreaterThan(0);
    expect(document.querySelector('.rcs-skel .rcs-thumb')).not.toBeNull();
    expect(screen.getByRole('searchbox')).not.toBeDisabled();
  });
});

describe('Brief 134 §2 speak copy keys', () => {
  it('uses the new idle and listening keys, present in all six locales', () => {
    const btn = src('src/features/review-v2/components/VoiceDictateButton.tsx');
    expect(btn).toContain('${k}speakSubV134');
    expect(btn).toContain('${k}listeningSubV134');
    for (const l of ['de', 'en', 'en-XA', 'es', 'ja', 'ko']) {
      const step = JSON.parse(src(`src/locales/${l}/courses.json`)).review.wizard.stepOne;
      expect(typeof step.speakSubV134).toBe('string');
      expect(typeof step.listeningSubV134).toBe('string');
    }
  });
});

describe('Brief 134 §4 tapping a shot shows it', () => {
  it('a tile tap changes the hero and never opens tagging; the chip opens it', () => {
    const tap = vi.fn(), tag = vi.fn();
    const { rerender } = render(<GolfShotStrip media={[media('a'), media('b')]} tags={{}} courseName="Worplesdon" onTap={tap} onTag={tag} shownId="a" onAdd={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Photo 2' }));
    expect(tap).toHaveBeenCalledWith(1); expect(tag).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByTestId('shot-chip')[0]);
    expect(tag).toHaveBeenCalledWith(0); expect(tap).toHaveBeenCalledTimes(1);
    rerender(<GolfShotStrip media={[media('a'), media('b')]} tags={{}} courseName="Worplesdon" onTap={tap} onTag={tag} shownId="b" onAdd={() => {}} />);
    expect(screen.getByRole('button', { name: 'Photo 2' })).toHaveAttribute('data-shown', 'true');
    expect(screen.getByRole('button', { name: 'Photo 1' })).not.toHaveAttribute('data-shown');
    expect(wizardShotHint({ media: [media('a')], tags: {}, courseName: 'Worplesdon', visibility: 'anyone', personal: true, edit: false }).text).toBe(WIZARD_STRIP_HINT);
  });
  it('the hero shows the shown shot and falls back to shot 1', () => {
    const props = { name: 'New post', onOpen: () => {}, onFold: () => {}, library: React.createRef<HTMLInputElement>(), camera: React.createRef<HTMLInputElement>(), onFiles: () => {} };
    const { container, rerender } = render(<WizardHero {...props} media={[media('a'), media('b')]} shownId="b" />);
    expect(container.querySelector('[data-hero-shown]')).toHaveAttribute('data-hero-shown', 'b');
    rerender(<WizardHero {...props} media={[media('a')]} shownId="b" />);
    expect(container.querySelector('[data-hero-shown]')).toHaveAttribute('data-hero-shown', 'a');
  });
});

describe('Ben ruling (Brief 171, replaces Brief 134 Option B now the photo hero is gone): a tile tap with no course', () => {
  it('opens that shot in the viewer', async () => {
    h.media = [{ id: 'a', type: 'image', previewUrl: '/a.jpg', frame: 'original' }, { id: 'b', type: 'image', previewUrl: '/b.jpg', frame: 'original' }];
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(<MemoryRouter><QueryClientProvider client={client}><StageComposer onClose={() => {}} /></QueryClientProvider></MemoryRouter>);
    expect(container.querySelector('.pw-hero')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Photo 2' })); });
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Brief 134 §5 empty caption caret', () => {
  it('shows the blinking caret while empty and removes it once text exists', () => {
    const { rerender } = render(<MentionsComposerInput value="" onChange={() => {}} placeholder="p" emptyCaret />);
    expect(screen.getByTestId('empty-caret')).toBeInTheDocument();
    rerender(<MentionsComposerInput value="hello" onChange={() => {}} placeholder="p" emptyCaret />);
    expect(screen.queryByTestId('empty-caret')).toBeNull();
  });
});

describe('Brief 134 §6 editor shows the whole shot', () => {
  it('Original fits the media with contain', () => {
    const { container } = render(<MediaStageV2 item={media('a')} index={0} total={1} onOpenAdjust={() => {}} onOpenCover={() => {}} />);
    const el = container.querySelector('[data-editor-media]') as HTMLElement;
    expect(el.style.objectFit).toBe('contain');
    expect(container.querySelector('[data-testid=editor-crop-frame]')).toBeNull();
  });
});

describe('Brief 134 §7 preview back returns to the composer', () => {
  it('closes the preview without the keep sheet and hides the Preview island', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(<MemoryRouter><QueryClientProvider client={client}><StageComposer onClose={() => {}} /></QueryClientProvider></MemoryRouter>);
    const preview = container.querySelector('.pw-preview') as HTMLButtonElement;
    expect(preview).not.toBeNull();
    await act(async () => { fireEvent.click(preview); });
    expect(screen.getByTestId('preview-open')).toBeInTheDocument();
    expect(container.querySelector('.pw-preview')).toBeNull();
    await act(async () => { fireEvent.click(container.querySelector('[data-island-back]') as HTMLElement); });
    expect(screen.queryByTestId('preview-open')).toBeNull();
    expect(document.querySelector('[data-title="Keep this post?"]')).toBeNull();
    await act(async () => { fireEvent.click(container.querySelector('[data-island-back]') as HTMLElement); });
    expect(document.querySelector('[data-title="Keep this post?"]')).not.toBeNull();
  });
});

describe('Brief 134 §8 Tagged search closes', () => {
  it('Done and Escape both close the sheet', async () => {
    // Brief 220: the results live in the tag sheet, which covers the page; nothing outside it can be tapped while it is open.
    render(<div><button type="button" data-testid="outside">x</button><PostTaggedSection suggestions={[person('a')]} tagged={[]} onToggle={() => {}} search={async () => []} selfId="self" /></div>);
    const opener = screen.getByRole('button', { name: 'Tag someone else' });
    fireEvent.click(opener);
    expect(screen.getByTestId('tag-list')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('tag-sheet-done'));
    expect(screen.queryByTestId('tag-list')).toBeNull();
    expect(screen.queryByTestId('tag-sheet-done')).toBeNull();
    fireEvent.click(opener);
    expect(screen.getByTestId('tag-list')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByTestId('tag-list')).toBeNull();
  });
  it('closing the sheet toggles nothing; the next avatar tap toggles once', () => {
    // Brief 220: the open sheet covers the page avatars, so no closing tap can land on one.
    const toggle = vi.fn();
    render(<PostTaggedSection suggestions={[person('a')]} tagged={[]} onToggle={toggle} search={async () => []} selfId="self" />);
    fireEvent.click(screen.getByRole('button', { name: 'Tag someone else' }));
    const avatar = document.querySelector('[data-tag-person=a]') as HTMLElement;
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByTestId('tag-list')).toBeNull();
    expect(toggle).not.toHaveBeenCalled();
    fireEvent.click(avatar);
    expect(toggle).toHaveBeenCalledTimes(1);
  });
  it('"and {n} more" and "1 other" copy', () => {
    expect(notifiedNames(['A', 'B', 'C', 'D', 'E'])).toBe('A, B and 3 more');
    expect(notifiedNames(['A', 'B', 'C'])).toBe('A, B, C');
    expect(shareSubLine(['A', 'B', 'C', 'D'], 0)).toBe('A, B and 2 more will be notified');
    expect(sameDayLead([person('a', true), person('b', true), person('c', true)], 0)).toBe('Firsta, Firstb and 1 other played the same day.');
    expect(sameDayLead([person('a', true), person('b', true), person('c', true), person('d', true)], 0)).toBe('Firsta, Firstb and 2 others played the same day.');
  });
});

describe('Brief 134 §9 every wizard sheet is the canvas', () => {
  // Brief 137 (Ben's ruling 1): the canvas now comes from the primitive, never a per-sheet override.
  const tagged = [
    ['src/features/composer-flow/KeyboardSearchSheet.tsx', 'post-v2/components/BottomSheet'],
    ['src/features/post-v2/components/CourseTagSheet.tsx', './BottomSheet'],
    ['src/features/post-v2/components/golf/GolfPostSections.tsx', '../BottomSheet'],
    ['src/features/post-v2/components/golf/ComposerGolf.tsx', '../BottomSheet'],
    ['src/features/post-v2/components/ScheduleSheetV2.tsx', './BottomSheet'],
    ['src/features/post-v2/components/ScheduledPostsSheetV2.tsx', './BottomSheet'],
    ['src/features/post-v2/components/DraftsSheetV2.tsx', './BottomSheet'],
    ['src/features/post-v2/components/CoverFrameSheet.tsx', './BottomSheet'],
    ['src/features/post-v2/components/AdjustSheet.tsx', './BottomSheet'],
    ['src/features/post-v2/components/video/VideoDetailsSheets.tsx', '../BottomSheet'],
  ] as const;
  it.each(tagged)('%s renders SHEET_CANVAS through its primitive', (file, primitive) => {
    expect(src(file)).toContain(`import BottomSheet from '${primitive.startsWith('post-v2') ? '@/features/' + primitive : primitive}'`);
    expect(src(file)).not.toContain('pw134-sheet');
  });
  it('the keep sheet and the shared rules use #0A0A0C with the top edge', () => {
    const primitive = src('src/features/post-v2/components/BottomSheet.tsx');
    expect(primitive).toContain('background: SHEET_CANVAS,');
    expect(primitive).toContain('borderTop: `1px solid ${SHEET_EDGE}`,');
    expect(src('src/features/post-v2/StageComposer.tsx')).toMatch(/'Keep this post\?'\}>/);
    expect(src('src/styles/post-wizard128.css')).not.toContain('pw134-sheet');
    expect(src('src/styles/review-wizard130.css')).toContain('.rw-sheet{width:100%;max-width:480px;background:#0A0A0C;border-top:1px solid rgba(255,255,255,.08);');
    expect(src('src/features/review-v2/components/ReviewHoleTags.tsx')).toContain("background: '#0A0A0C'");
  });
});
