/**
 * BRIEF_REVIEW_STEP_ONE — the photo header and its fold, the Speak card's four
 * states, the always-present box, tray hole chips and the step 1 footer.
 * Structure only; translated words are never asserted.
 */
import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, cleanup, fireEvent, act, renderHook, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

// The photo hero's two reads, mocked so the header tests stay about the header.
let mockStanding: { globalRank: number | null; regionalRank: number | null; usaRank: number | null } | null = null;
let mockRefLine: string | null = null;
vi.mock('@/hooks/useCourseTop100Standing', () => ({ useCourseTop100Standing: () => ({ data: mockStanding }) }));
vi.mock('@/components/courses/course-detail/about/useHeroReferenceLine', () => ({
  TEE_CHANGED_EVENT: 'clb:course-tee-changed',
  useHeroReferenceLine: () => mockRefLine,
}));

const rec = {
  isRecording: false, duration: 0, stream: null as MediaStream | null, audioBlob: null as Blob | null,
  startRecording: vi.fn(), stopRecording: vi.fn(), resetRecording: vi.fn(),
};
vi.mock('@/hooks/useVoiceRecorder', () => ({ useVoiceRecorder: () => rec }));
let resolveTranscript: (s: string) => void = () => {};
vi.mock('@/lib/transcribeAudio', () => ({ transcribeAudio: vi.fn(() => new Promise<string>(r => { resolveTranscript = r; })) }));

import { VoiceDictateButton } from '@/features/review-v2/components/VoiceDictateButton';
import { MediaTray } from '@/features/review-v2/components/MediaTray';
import { ReviewHoleTags } from '@/features/review-v2/components/ReviewHoleTags';
import { headerScore } from '@/features/review-v2/hooks/useReviewHeaderFacts';
import { courseMastheadKicker } from '@/features/courses/_shared/courseRankLabels';
import type { MediaItem } from '@/features/review-v2/types';

afterEach(cleanup);
beforeEach(() => {
  rec.isRecording = false; rec.audioBlob = null; rec.duration = 0; vi.clearAllMocks();
  mockStanding = null; mockRefLine = null;
});


describe('header forms', () => {
  it('splits the members copy into singular and plural in every locale', () => {
    for (const loc of ['en', 'en-XA', 'de', 'es', 'ja', 'ko']) {
      const json = JSON.parse(readFileSync(resolve(__dirname, `../../src/locales/${loc}/courses.json`), 'utf8'));
      const stepOne = json.review.wizard.stepOne;
      expect(stepOne.fromMembers).toBeUndefined();
      expect(stepOne.fromMembers_one).toBe('from {{count}} member');
      expect(stepOne.fromMembers_other).toBe('from {{count}} members');
    }
  });
});

describe('speak card', () => {
  const state = (c: HTMLElement) => c.querySelector('[data-speak-state]')?.getAttribute('data-speak-state');
  it('idle empty, idle with text, listening, writing — words only when transcription returns', async () => {
    const onAppend = vi.fn();
    const onStart = vi.fn();
    const { container, rerender } = render(<VoiceDictateButton idleVariant="hero" onAppend={onAppend} onStart={onStart} />);
    expect(state(container)).toBe('idle');
    fireEvent.click(container.querySelector('button')!);
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(rec.startRecording).toHaveBeenCalledTimes(1);

    rerender(<VoiceDictateButton idleVariant="hero" hasText onAppend={onAppend} />);
    expect(state(container)).toBe('idle-more');

    rec.isRecording = true;
    rerender(<VoiceDictateButton idleVariant="hero" onAppend={onAppend} />);
    expect(state(container)).toBe('listening');
    expect(container.querySelector('[data-speak-stop]')).not.toBeNull();
    expect(container.querySelector('[data-speak-timer]')).not.toBeNull();
    expect(container.querySelector('[data-speak-wave]')).not.toBeNull();
    fireEvent.click(container.querySelector('button')!);
    expect(rec.stopRecording).toHaveBeenCalledTimes(1);

    rec.isRecording = false;
    rec.audioBlob = new Blob(['a']);
    rerender(<VoiceDictateButton idleVariant="hero" onAppend={onAppend} />);
    await waitFor(() => expect(state(container)).toBe('writing'));
    expect(container.querySelector('[data-speak-spinner]')).not.toBeNull();
    expect(container.querySelector('[data-speak-timer]')).toBeNull();
    expect(onAppend).not.toHaveBeenCalled();
    await act(async () => { resolveTranscript('Lovely greens'); });
    expect(onAppend).toHaveBeenCalledWith('Lovely greens');
  });
});

const item = (id: string): MediaItem => ({ id, type: 'image', previewUrl: `https://m.test/${id}.jpg`, status: 'uploaded', progress: 100 });

describe('photo row', () => {
  // Brief 130 ruling: sizes follow the mock (92×116) and are CSS-owned by the scoped wizard sheet.
  const wizardCss = readFileSync('src/styles/review-wizard130.css', 'utf8');
  it('step 1 tiles follow the post wizard shot geometry with the add tile after them and chips drawn', () => {
    const { container } = render(<MediaTray appearance="step1" items={[item('a')]} onPick={vi.fn()} onRemove={vi.fn()} renderChip={() => <span data-chip-probe />} />);
    const add = container.querySelector('[data-step1-add]') as HTMLElement;
    expect(add.getAttribute('data-step1-add')).toBe('more');
    expect(add.className).toBe('rw-add');
    expect(container.querySelector('.rw-tile')).not.toBeNull();
    expect((container.querySelector('.rw-tile') as HTMLElement).style.height).toBe('360px');
    expect((container.querySelector('.rw-tile') as HTMLElement).style.width).toBe('270px');
    expect(add.style.width).toBe('110px');
    expect(add.style.height).toBe('360px');
    expect(add.parentElement!.lastElementChild).toBe(add);
    expect(container.querySelectorAll('[data-chip-probe]')).toHaveLength(1);
  });
  it('empty step 1 shows the 92×116 Add with the aside beside it', () => {
    const { container } = render(<MediaTray appearance="step1" items={[]} onPick={vi.fn()} onRemove={vi.fn()} emptyAside={<span data-aside />} />);
    const add = container.querySelector('[data-step1-add]') as HTMLElement;
    expect(add.className).toBe('rw-add');
    expect(wizardCss).toMatch(/\.rw-add\{[^}]*width:92px;height:116px/);
    expect(add.nextElementSibling?.querySelector('[data-aside]')).not.toBeNull();
  });
});

const tags = (assignments: Record<string, number> = {}) => ({
  holes: [1, 2, 3], shots: [item('a'), item('b')], assignments, assign: vi.fn(), unassign: vi.fn(),
  metadata: {},
}) as unknown as Parameters<typeof ReviewHoleTags>[0];

describe('hole tagger from the chip', () => {
  it('hides the shot list and opens the sheet on the requested shot', () => {
    const { queryByLabelText, rerender } = render(<ReviewHoleTags {...tags()} hideShotList focusShotId={null} />);
    expect(queryByLabelText('Tag photo 1')).toBeNull();
    rerender(<ReviewHoleTags {...tags()} hideShotList focusShotId="b" />);
    const current = document.querySelector('[aria-current="true"]') as HTMLElement;
    expect(current.getAttribute('aria-label')).toContain('Shot 2 of 2');
  });
  it('a tagged shot opens in the tagged state', () => {
    const { rerender, getByText } = render(<ReviewHoleTags {...tags({ a: 2 })} hideShotList focusShotId={null} />);
    rerender(<ReviewHoleTags {...tags({ a: 2 })} hideShotList focusShotId="a" />);
    expect(getByText('Remove tag')).toBeTruthy();
  });
});

