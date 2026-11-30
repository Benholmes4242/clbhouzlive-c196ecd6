/**
 * FIXES — viewer, News heroes, Messages, Find people, course actions.
 * Structure is asserted; copy only where the brief fixes the words.
 */
import React, { useState } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(() => Promise.resolve({ data: null, error: null })) } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useAllScores: () => ({ data: [] }) }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));

import { resolveRestingRect, getCurrentViewport } from '@/lib/media/resolveRestingRect';
import { useFullscreenFeedStore } from '@/store/fullscreenFeedStore';
import { resolveViewerRect } from '@/components/feed/FeedSlide';
import { CHROME_CLEARANCE } from '@/lib/chromeClearance';
import { HybridPhotoFrame, CLEAR_PHOTO_TOP, CLEAR_FADE_PX } from '@/features/tourhub/components/overview-v3/HybridPhotoFrame';
import { inboxRecordLine } from '@/pages/messaging-v2/ConversationRow';
import { SharedGroundStrip } from '@/pages/messaging-v2/SharedGroundStrip';
import { HeadToHeadCard } from '@/pages/messaging-v2/HeadToHeadCard';
import { RoundsTogetherToggle } from '@/pages/messaging-v2/RoundsTogetherToggle';
import { headToHead, dedupeSharedRounds, type SharedGround } from '@/hooks/messaging/useSharedGround';
import type { SharedRoundResult } from '@/lib/whs/api';
import { FindPeopleBusinessAvatar, findPeopleBottomPad } from '@/pages/FindPeoplePage';
import { avatarFallbackFill } from '@/lib/avatarFallback';

afterEach(cleanup);
const src = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf8');
const VP = { w: 390, h: 844, safeTop: 47, safeBottom: 34, safeLeft: 0, safeRight: 0 };

const round = (over: Partial<SharedRoundResult> = {}): SharedRoundResult => ({
  play_date: '2026-10-29', course_id: 'course-1', course_name: 'Sundridge Park Golf Club (East)',
  user_stableford: 36, rival_stableford: 34, user_gross: 80, rival_gross: 84,
  stableford_outcome: 'W', gross_outcome: 'W', ...over,
});
const groundOf = (rounds: SharedRoundResult[]): SharedGround => ({
  rounds: dedupeSharedRounds(rounds), count: rounds.length,
  lastCourseName: rounds[0]?.course_name ?? null, lastPlayDate: rounds[0]?.play_date ?? null, record: headToHead(rounds),
});
const t = (_k: string, o?: Record<string, unknown>) => (o?.defaultValue as string) ?? '';

describe('1 viewer: one geometry everywhere', () => {
  it('reserves no comment band: the viewport bottom is the home-indicator inset', () => {
    const vp = getCurrentViewport(false);
    expect(vp.safeBottom).toBeLessThan(56);
    expect(getCurrentViewport(true).safeBottom).toBe(0);
  });
  it('rests a 16:9 video contained with nothing subtracted beyond the inset', () => {
    const r = resolveRestingRect(1600, 900, VP, 'video');
    expect(r.fit).toBe('contain');
    expect(r.width).toBe(390);
    expect(r.top + r.height / 2).toBeCloseTo((47 + 810) / 2);
  });
  it('anchors a 9:16 video at y=0, uncropped', () => {
    const r = resolveRestingRect(900, 1600, VP, 'video');
    expect(r.top).toBe(0);
    expect(r.fit).toBe('contain');
    expect(r.height).toBeLessThanOrEqual(844 - 34);
  });
  it('the self-backdrop overscans the slide so it fills to the bottom edge with no hard edge', () => {
    const slide = src('components/feed/FeedSlide.tsx');
    expect(slide).toContain("position: 'absolute', inset: -40, width: 'calc(100% + 80px)', height: 'calc(100% + 80px)'");
    expect(src('lib/media/resolveRestingRect.ts')).not.toContain('bandHeightPx');
  });
  it('review tiles open the canonical viewer with the same contain geometry', () => {
    useFullscreenFeedStore.setState({ openedFrom: 'course-reviews', courseGallery: null, syntheticPosts: false } as never);
    const r = resolveViewerRect(1080, 1350, VP, 'image');
    expect(r).toEqual(resolveRestingRect(1080, 1350, VP, 'image'));
    const tab = src('components/courses/course-detail/CourseReviewsTab.tsx');
    expect(tab).toContain("openedFrom: 'course-reviews'");
    expect(tab).toContain('openWithOrigin({');
  });
});

describe('2 News heroes clearIslands', () => {
  const props = { title: 'story', kicker: 'kicker', image: 'https://x.test/p.jpg', stateKey: 'news-lead' };
  it('starts the sharp photo 24px below the islands and shades only the backdrop strip', () => {
    const { container } = render(<HybridPhotoFrame {...props} clearIslands />);
    const sharp = container.querySelector('[data-photo-clear]') as HTMLElement;
    const strip = container.querySelector('[data-photo-strip-shade]') as HTMLElement;
    expect(CLEAR_PHOTO_TOP).toBe(`calc(${CHROME_CLEARANCE} + 24px)`);
    expect(CLEAR_FADE_PX).toBe(56);
    expect(sharp).not.toBeNull();
    expect(strip).not.toBeNull();
    // The legacy full-frame fade (with its top shade) is not drawn over the sharp photo.
    expect(container.querySelectorAll('[data-photo-band-fade]')).toHaveLength(1);
    expect(container.querySelector('[data-photo-clear-fade]')).not.toBeNull();
    const css = src('styles/tour-overview-hybrid.css');
    expect(css).toContain('filter:blur(24px) brightness(.62) saturate(1.05); transform:scale(1.15)');
    expect(css).toContain('#000 56px');
    expect(css).toContain('rgba(10,10,12,0) 55%');
  });
});

describe('3 Messages', () => {
  it('capitalises the inbox context line', () => {
    expect(inboxRecordLine(groundOf([round(), round({ play_date: '2026-10-22' }), round({ play_date: '2026-10-15', gross_outcome: 'L' })]), 'Danny', t).record).toBe('You lead 2–1 on gross');
    expect(inboxRecordLine(groundOf([round(), round({ play_date: '2026-10-22', gross_outcome: 'L' })]), 'Danny', t).record).toBe('All square 1–1 on gross');
    const json = JSON.parse(src('locales/en/messaging.json'));
    expect(json.context.youLead.startsWith('You')).toBe(true);
    expect(json.context.allSquare.startsWith('All')).toBe(true);
  });
  it('round tiles read "You won"', () => {
    render(<MemoryRouter><SharedGroundStrip ground={groundOf([round()])} rivalFirstName="Thomas" /></MemoryRouter>);
    expect(screen.getByTestId('shared-round-card').textContent).toContain('You won');
  });
  it('the thread header has no photo layer', () => {
    const page = src('pages/messaging-v2/ThreadV2Page.tsx');
    expect(page).not.toContain('msg-photo');
    expect(page).not.toContain('useMessagesStagePhoto');
    expect(page).not.toContain('photoIn');
    expect(page).toContain('useState(false)');
  });
  it('the rounds strip is collapsed by default and toggles with aria-expanded', () => {
    const ground = groundOf([round(), round({ play_date: '2026-10-22' })]);
    function Harness() {
      const [open, setOpen] = useState(false);
      return <MemoryRouter>
        <HeadToHeadCard record={ground.record!} rivalFirstName="Thomas" onOpen={() => {}} foot={<RoundsTogetherToggle count={2} open={open} onToggle={() => setOpen(o => !o)} />} />
        {open ? <SharedGroundStrip ground={ground} rivalFirstName="Thomas" /> : null}
      </MemoryRouter>;
    }
    render(<Harness />);
    const toggle = screen.getByTestId('rounds-together-toggle');
    expect(toggle.tagName).toBe('BUTTON');
    expect(toggle.closest('button')).toBe(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryAllByTestId('shared-round-card')).toHaveLength(0);
    expect(toggle.style.fontSize).toBe('12.5px');
    expect(toggle.style.fontWeight).toBe('600');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByTestId('shared-round-card')).toHaveLength(2);
    expect((toggle.querySelector('svg') as SVGElement).style.transform).toBe('rotate(180deg)');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('4 Find people', () => {
  it('pads the content by the measured footer plus 16px', () => {
    expect(findPeopleBottomPad(130.4)).toBe(147);
    expect(findPeopleBottomPad(0)).toBe(120);
  });
  it('draws a logo-less business on the dark fallback, white plate only under a logo', () => {
    const { container, rerender } = render(<FindPeopleBusinessAvatar id="b1" name="Piltdown Golf Club" />);
    const el = container.querySelector('[data-business-avatar]') as HTMLElement;
    expect(el.getAttribute('data-business-avatar')).toBe('fallback');
    const probe = document.createElement('div');
    probe.style.background = avatarFallbackFill('b1');
    expect(el.style.background).toBe(probe.style.background);
    expect(el.style.border).toContain('1px');
    rerender(<FindPeopleBusinessAvatar id="b1" name="Piltdown Golf Club" logoUrl="https://x.test/l.png" />);
    expect(container.querySelector('[data-business-avatar]')!.getAttribute('data-business-avatar')).toBe('logo');
  });
});

describe('5 course actions', () => {
  it('Rated takes the white active state', () => {
    const css = src('features/played/played.css');
    expect(css).toContain('.pl-act[data-rated="true"]{background:rgba(248,250,252,.10);border-color:rgba(248,250,252,.55);color:#F8FAFC;font-weight:700;box-shadow:0 0 12px rgba(248,250,252,.18)}');
    expect(css).toContain('.pl-act[data-rated="true"] svg{fill:#F8FAFC');
    expect(src('features/played/CoursePlayedRow.tsx')).toContain('data-rated="true"');
  });
});
