import React from 'react';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/lib/routeChrome', () => ({
  claimOverlayChrome: vi.fn(),
  releaseOverlayChrome: vi.fn(),
  applyRouteChrome: vi.fn(),
  reassertRouteChrome: vi.fn(),
}));
vi.mock('@/components/AccessControl', () => ({ default: ({ children }: { children: React.ReactNode }) => children }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'player' }, loading: false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: null }) }));
vi.mock('@/features/review-v2/hooks/useReviewMediaPipeline', () => ({ useReviewMediaPipeline: () => ({ items: [], count: 0, pickerError: null, pendingRemovals: () => [], commitRemovals: vi.fn(), discardRemovals: vi.fn() }) }));
vi.mock('@/features/review-v2/hooks/useReviewSubmit', () => ({ useReviewSubmit: () => ({ submitting: false }) }));
vi.mock('@/features/post-v2/lib/golfPostReads', () => ({ fetchPlayedWithSuggestions: async () => [], readWithCandidates: async () => [], searchMembers: async () => [] }));
vi.mock('@/features/review-v2/lib/reviewWith', () => ({ readReviewWith: async () => [], writeReviewWith: async () => ({ saved: [], error: null }), syncReviewWith: async () => null }));
vi.mock('@/lib/mentions/syncMentions', () => ({ syncMentionsForContent: async () => ({ added: 0, removed: 0, kept: 0 }) }));
vi.mock('@/features/review-v2/hooks/useReviewHoleTags', () => ({ useReviewHoleTags: () => ({ holes: [], assignments: {} }) }));
vi.mock('@/features/review-v2/hooks/useReviewHeaderFacts', async (importOriginal) => ({ ...(await importOriginal<typeof import('@/features/review-v2/hooks/useReviewHeaderFacts')>()), useReviewHeaderFacts: () => ({ avg: null, count: 0, rank: null }) }));
vi.mock('@/features/review-v2/hooks/useMyRatedScores', () => ({ useMyRatedScores: () => ({ data: [] }), calibrationRank: () => null }));
vi.mock('@/hooks/top100/useTop100Config', () => ({ useTop100Config: () => ({ subscoreMinRatings: 10 }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn(), ratings: { modalOpened: vi.fn(), sliderChanged: vi.fn() } } }));
vi.mock('@/components/mentions/MentionsComposerInput', () => ({ MentionsComposerInput: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => <textarea aria-label="Review" value={value} onChange={e => onChange(e.target.value)} /> }));
vi.mock('@/features/review-v2/components/VoiceDictateButton', () => ({ VoiceDictateButton: () => null }));

import ReviewComposerV2 from '@/features/review-v2/ReviewComposerV2';
import { claimOverlayChrome, releaseOverlayChrome } from '@/lib/routeChrome';
import { DRAFT_VERSION, writeDraft } from '@/features/review-v2/hooks/useReviewComposer';

beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); });
afterEach(cleanup);

// Brief 130 ruling: the wizard canvas is #0A0A0C; step 1's scrolling hero runs behind the notch.
const canvasClaim = { id: 'review-composer', statusBarStyle: 'light', statusBarColor: 'FF0A0A0C', shieldColor: '#0A0A0C' };
const photoClaim = { ...canvasClaim, statusBarColor: '00000000', shieldColor: 'transparent' };

function mount({ overlay = false, edit = false } = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(['rv2-course', 'course'], { id: 'course', name: 'Kingsbarns', thumbnail_image: '/course.jpg' });
  qc.setQueryData(['rv2-existing', 'course', 'player'], edit ? { id: 'rating', rating: 8, design_score: 8, condition_score: 8, clubhouse_score: 8, facilities_score: 8, review: '', share_to_feed: true } : null);
  qc.setQueryData(['rv2-existing-media', 'rating'], []);
  qc.setQueryData(['rv2-me', 'player'], { display_name: 'Player' });
  qc.setQueryData(['rv2-rating-count', 'course'], 0);
  return render(<QueryClientProvider client={qc}><MemoryRouter initialEntries={[{ pathname: '/courses/course/rate', state: overlay ? { backgroundLocation: { pathname: '/clubhouse' } } : null }]}><Routes><Route path="/courses/:courseId/rate" element={<ReviewComposerV2 />} /></Routes></MemoryRouter></QueryClientProvider>);
}

function expectOneRelease(unmount: () => void) {
  expect(releaseOverlayChrome).not.toHaveBeenCalled();
  unmount();
  expect(releaseOverlayChrome).toHaveBeenCalledTimes(1);
  expect(releaseOverlayChrome).toHaveBeenCalledWith('review-composer');
}

it.each([false, true])('step 1 claims transparent in create, overlay=%s, with one unmount release', overlay => {
  const view = mount({ overlay });
  expect(view.container.querySelector('[data-step1-hero]')).not.toBeNull();
  expect(claimOverlayChrome).toHaveBeenLastCalledWith(photoClaim);
  expectOneRelease(view.unmount);
});

it.each([false, true])('step 1 claims transparent in edit, overlay=%s, with one unmount release', overlay => {
  const view = mount({ overlay, edit: true });
  expect(view.container.querySelector('[data-step1-hero]')).not.toBeNull();
  expect(claimOverlayChrome).toHaveBeenLastCalledWith(photoClaim);
  expectOneRelease(view.unmount);
});

it.each([false, true])('step 2 claims canvas, overlay=%s, and releases once', overlay => {
  writeDraft('course', { v: DRAFT_VERSION, step: 3, savedAt: Date.now(), overall: null, scores: { design: null, condition: null, clubhouse: null, facilities: null }, reviewText: '', shareToFeed: true, teeLabel: null });
  const view = mount({ overlay });
  expect(view.container.querySelector('[data-step1-hero]')).toBeNull();
  expect(claimOverlayChrome).toHaveBeenLastCalledWith(canvasClaim);
  expectOneRelease(view.unmount);
});
