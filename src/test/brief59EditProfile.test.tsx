/** Brief 59: Creator profile tile, Other clubs one-sheet search, coach result label. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { readFileSync } from 'node:fs';
import type { ProfileFormData } from '@/components/profile/profile-wizard/types';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({ coach: null as unknown, hits: [] as { id: string; name: string; logo_url: null; slug: string; category: string }[] }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/features/home-club/useHomeClubStatus', () => ({ useHomeClubStatus: () => ({ state: 'none', pendingName: null }) }));
vi.mock('@/features/home-club/useHomeClubSearch', () => ({ useHomeClubSearch: (q: string) => ({ loading: false, error: null, data: q.length >= 2 ? [{ id: 'park', name: 'Park Golf Club', region: 'Kent', sub_country: 'England' }] : [] }) }));
vi.mock('@/features/home-club/useSetHomeClub', () => ({ useSetHomeClub: () => ({ isPending: false, mutateAsync: vi.fn() }) }));
vi.mock('@/hooks/useUserTopTenCourses', () => ({ useUserTopTenCourses: () => ({ topTen: [] }) }));
vi.mock('@/components/profile/courses/AddCourseModal', () => ({ AddCourseModal: () => null }));
vi.mock('@/features/coach/hooks', () => ({ useMyCoach: () => ({ data: h.coach, isSuccess: true, isError: false }), useMyPastCoaches: () => ({ data: [], isSuccess: true, isError: false }), useCoachFinder: (query: string) => ({ data: { following: [], results: query.trim() ? h.hits.map(b => ({ kind: 'business', id: b.id, name: b.name, avatar_url: b.logo_url, slug: b.slug, subtitle: b.category, relation: 'none' })) : [] }, searchQuery: query.trim(), isSuccess: true, isError: false, isPending: false, isSearching: false }), useInvalidateCoach: () => vi.fn(), useCoachHandicap: () => ({ current: 1, loading: false }), coachRpc: vi.fn(async (name: string) => name === 'search_coaches' ? h.hits.map(b => ({ kind: 'business', id: b.id, name: b.name, avatar_url: b.logo_url, slug: b.slug, subtitle: b.category })) : null) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => {
  const c: Record<string, unknown> = {}; for (const k of ['select', 'ilike', 'eq', 'in']) c[k] = () => c; c.limit = async () => ({ data: h.hits, error: null }); return c;
} } }));

import { EditProfileType, CREATOR_OFF_LINE, CREATOR_ON_LINE } from '@/features/edit-profile/EditProfileType';
import { EditProfileGolf, type GolfPatch } from '@/features/edit-profile/EditProfileGolf';
import { HomeClubPickerHost } from '@/features/home-club/HomeClubPickerHost';
import { closeHomeClubPicker } from '@/features/home-club/homeClubPickerStore';
import { YourCoachRow, type CoachRowActions } from '@/features/coach/CoachSheets';
import { createRef } from 'react';

const form: ProfileFormData = { displayName: 'Ben', username: 'ben', firstName: 'Ben', lastName: 'Holmes', bio: '', city: '', country: '', gender: 'male', profilePhotoUrl: null, headerPhotoUrl: null, profilePhotoBlob: null, headerPhotoBlob: null, homeClubName: '', primaryClubId: null, additionalClubs: [], handicapIndex: '', homeClubVisibility: 'private', additionalClubsVisibility: 'friends', topTenVisibility: 'private', isPublic: false, isCreator: false, websites: [], instagramHandle: '', twitterHandle: '', tiktokHandle: '', youtubeHandle: '' };
const wrap = (ui: ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider>);
afterEach(() => { act(() => closeHomeClubPicker()); cleanup(); });

describe('Brief 59 §1 Creator profile tile', () => {
  it('row holds the title and the off-state line; no note paragraph', () => {
    wrap(<EditProfileType isCreator={false} onSave={async () => true} />);
    const row = screen.getByTestId('ep-profile-type');
    expect(row.textContent).toContain('Creator profile');
    expect(row.textContent).toContain(CREATOR_OFF_LINE);
    expect(document.querySelector('.ep-creator-note')).toBeNull();
  });
  it('toggling on renders the on-state line', async () => {
    wrap(<EditProfileType isCreator={false} onSave={async () => true} />);
    fireEvent.click(screen.getByRole('switch'));
    await waitFor(() => expect(screen.getByTestId('ep-creator-sub').textContent).toBe(CREATOR_ON_LINE));
  });
  it('neither line mentions a label', () => { expect(CREATOR_OFF_LINE.toLowerCase()).not.toContain('label'); expect(CREATOR_ON_LINE.toLowerCase()).not.toContain('label'); });
  it('Creator and Golf professional share one card', async () => {
    vi.doMock('@/features/pro-verification/useMyProStatus', () => ({ useMyProStatus: () => ({ verified: false, pending: false, declined: false, kind: null, tour: null, club: null, reviewReason: null }), useInvalidateMyProStatus: () => vi.fn() }));
    const { EditProfilePro } = await import('@/features/edit-profile/EditProfilePro');
    wrap(<div className="ep-rows ep7-rows"><EditProfileType isCreator={false} onSave={async () => true} /><EditProfilePro userId="me" /></div>);
    const creator = screen.getByTestId('ep-profile-type'); const pro = screen.getByTestId('ep-pro'); const card = creator.closest('.ep-rows');
    expect(card).not.toBeNull(); expect(pro.closest('.ep-rows')).toBe(card);
    expect(creator.compareDocumentPosition(pro) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

function Golf({ initial = [] as ProfileFormData['additionalClubs'] }) {
  const [clubs, setClubs] = useState(initial);
  return <><EditProfileGolf userId="me" form={{ ...form, additionalClubs: clubs }} connection={null} egHandicapIndex={null} manualHandicapIndex={null} onSave={async (_f, p: GolfPatch) => { if (p.additionalClubs) setClubs(p.additionalClubs); return true; }} /><HomeClubPickerHost /></>;
}
const both = () => !!document.querySelector('[data-testid="ep-sheet-additionalClubs"]') && !!document.querySelector('[data-testid="ep-sheet-homeClub"]');
const watch = () => { const seen = { both: false }; const mo = new MutationObserver(() => { if (both()) seen.both = true; }); mo.observe(document.body, { childList: true, subtree: true }); return { seen, stop: () => mo.disconnect() }; };
const row = (k: string) => fireEvent.click(document.querySelector(`[data-row="${k}"]`)!);
const pickPark = async () => {
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Park' } });
  fireEvent.click(await screen.findByRole('button', { name: /Park Golf Club/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Add club' }));
};

describe('Brief 59 §2 Other clubs one sheet at a time', () => {
  it('zero clubs opens the search directly titled Add a club, no list sheet', () => {
    wrap(<Golf />); row('additionalClubs');
    expect(screen.getByTestId('ep-sheet-homeClub').querySelector('h1')?.textContent).toBe('Add a club');
    expect(screen.queryByTestId('ep-sheet-additionalClubs')).toBeNull();
  });
  it('from the list, Add a club unmounts the list before the search mounts', () => {
    wrap(<Golf initial={[{ id: 'a', clubId: 'a', name: 'Shortlands' }]} />); row('additionalClubs');
    expect(screen.getByTestId('ep-sheet-additionalClubs')).toBeInTheDocument();
    const w = watch();
    fireEvent.click(screen.getByRole('button', { name: 'Add a club' }));
    w.stop();
    expect(screen.queryByTestId('ep-sheet-additionalClubs')).toBeNull();
    expect(screen.getByTestId('ep-sheet-homeClub')).toBeInTheDocument();
    expect(w.seen.both).toBe(false);
  });
  it('picking saves and remounts the list with the new club', async () => {
    wrap(<Golf />); row('additionalClubs');
    const w = watch(); await pickPark(); w.stop();
    const list = await screen.findByTestId('ep-sheet-additionalClubs');
    expect(list.textContent).toContain('Park Golf Club');
    expect(w.seen.both).toBe(false);
  });
  it('closing the search returns to the list', () => {
    wrap(<Golf initial={[{ id: 'a', clubId: 'a', name: 'Shortlands' }]} />); row('additionalClubs');
    fireEvent.click(screen.getByRole('button', { name: 'Add a club' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByTestId('ep-sheet-additionalClubs')).toBeInTheDocument();
  });
  it('the Home club row still opens a sheet titled Home club', () => {
    wrap(<Golf />); row('homeClub');
    expect(screen.getByTestId('ep-sheet-homeClub').querySelector('h1')?.textContent).toBe('Home club');
  });
});

describe('Brief 59 §3 coach search result subtitle', () => {
  beforeEach(() => { h.coach = null; h.hits = [{ id: 'c', name: 'CoachTalk', logo_url: null, slug: 'c', category: 'Coach / Instructor' }, { id: 'g', name: 'Swing Academy', logo_url: null, slug: 'g', category: 'Golf Academy' }]; });
  it('Coach and Golf Academy results render a subtitle that is not the key', async () => {
    const ref = createRef<CoachRowActions>();
    wrap(<YourCoachRow ref={ref} viewerId="me" appearance="editProfile" />);
    act(() => ref.current?.open());
    fireEvent.click(document.querySelector('[data-coach-find-action]') as HTMLElement);
    fireEvent.change(document.querySelector('[data-coach-search]')!, { target: { value: 'co' } });
    for (const id of ['c', 'g']) {
      const sub = (await waitFor(() => { const el = document.querySelector(`[data-coach-picker-row="${id}"] small`); if (!el) throw new Error('no result'); return el; })).textContent ?? '';
      expect(sub.length).toBeGreaterThan(0);
      expect(sub).not.toMatch(/^business\.hero\.word\./);
    }
  });
  it.each(['de', 'en', 'en-XA', 'es', 'ja', 'ko'])('%s common has both word keys', l => {
    const words = JSON.parse(readFileSync(`src/locales/${l}/common.json`, 'utf8')).business.hero.word;
    expect(typeof words.coach).toBe('string'); expect(typeof words.academy).toBe('string');
  });
});
