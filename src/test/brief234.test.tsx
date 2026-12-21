/** Brief 234: last code findings from the 13:27 scan, and the Insights 403. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SIX_DIGIT_DRAW_LIMIT, sixDigitCode } from '../../supabase/functions/_shared/secureCode';
import { MAX_OVERLAY_TEXT, MAX_TEXT_OVERLAYS, PROCESSED_SVG_MAX_BYTES, overlayRefusal, processedSizeRefusal } from '../../supabase/functions/_shared/processedImageLimits';
import { MEMBER_IMAGE_MAX_BYTES } from '../../supabase/functions/_shared/uploadRules';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const h = vi.hoisted(() => ({
  business: {} as any, membership: {} as any, funnel: {} as any, insights: {} as any, postDays: {} as any,
  reach: {} as any, engagement: {} as any, followers: {} as any, audience: {} as any, reviews: {} as any, course: {} as any,
  funnelArgs: vi.fn(), navigate: vi.fn(),
}));
vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => h.business }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => h.membership }));
vi.mock('@/hooks/useBusinessInsightsFunnel', () => ({ useBusinessInsightsFunnel: (id: string | undefined, days: number) => { h.funnelArgs(id, days); return h.funnel; } }));
vi.mock('@/hooks/useBusinessInsights', () => ({ useBusinessInsights: (_id: string, range: string) => ({ ...h.insights, days: Number.parseInt(range, 10) }) }));
vi.mock('@/hooks/useBusinessPostDays', () => ({ useBusinessPostDays: () => h.postDays }));
vi.mock('@/hooks/useBusinessPostReach', () => ({ useBusinessPostReach: () => h.reach }));
vi.mock('@/hooks/useBusinessEngagement', () => ({ useBusinessEngagement: () => h.engagement }));
vi.mock('@/hooks/useBusinessFollowers', () => ({ useBusinessFollowers: () => h.followers }));
vi.mock('@/hooks/useBusinessAudience', async orig => ({ ...(await orig<typeof import('@/hooks/useBusinessAudience')>()), useBusinessAudience: () => h.audience }));
vi.mock('@/hooks/useBusinessReviewSummary', () => ({ useBusinessReviewSummary: () => h.reviews }));
vi.mock('@/hooks/useBusinessCourseActivity', () => ({ useBusinessCourseActivity: () => h.course }));
vi.mock('@/hooks/useBottomNavVisibility', () => ({ useHideBottomNav: () => {} }));
vi.mock('@/stores/usePostStudioStore', () => ({ usePostStudioStore: { getState: () => ({ openPostStudio: vi.fn() }) } }));
vi.mock('@/components/manage/ManagePageShell', () => ({
  ManagePageShell: ({ title, subtitle, belowTitle, children }: any) => (
    <div data-shell data-title={title}><div data-shell-subtitle>{subtitle}</div><div data-shell-below>{belowTitle}</div>{children}</div>
  ),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ update: () => ({ eq: () => ({ select: async () => ({ data: [], error: null }) }) }) }) } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'member' }, loading: false }) }));
vi.mock('@/hooks/useBusinessImageUpload', () => ({ useBusinessImageUpload: () => ({ uploadLogo: vi.fn(), uploadCover: vi.fn(), removeLogo: vi.fn(), removeCover: vi.fn() }) }));
vi.mock('@/components/business/RequestAccessModal', () => ({ RequestAccessModal: () => null }));
vi.mock('@/components/business/RequestClubModal', () => ({ RequestClubModal: () => null }));
vi.mock('@/components/map/MapPreview', () => ({ MapPreview: () => null }));
vi.mock('@/lib/toast', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn(), warning: vi.fn() }) }));
vi.mock('@/config/maps', () => ({ MAP_CONFIG: { TOKEN: 'token', STYLE_URL: 'style' }, applyClbhouzMapStyle: vi.fn() }));
vi.mock('mapbox-gl/dist/mapbox-gl.css', () => ({}));
vi.mock('react-router-dom', async orig => ({ ...(await orig<typeof import('react-router-dom')>()), useNavigate: () => h.navigate }));

import BusinessInsightsPageV2 from '@/pages/BusinessInsightsPageV2';
import BusinessProfileEditor from '@/pages/BusinessProfileEditor';

const fn = (name: string) => readFileSync(`supabase/functions/${name}/index.ts`, 'utf8');
const overlays = (n: number, text = 'Hole 7') => Array.from({ length: n }, (_, i) => ({ id: String(i), text, x: 0, y: 0, scale: 1, style: 'plain' }));

describe('Brief 234 item 1: the domain code comes from the secure random source', () => {
  it('send-domain-verification-code no longer uses Math.random', () => {
    const src = fn('send-domain-verification-code');
    expect(src).not.toContain('Math.random');
    expect(src).toContain("import { sixDigitCode } from '../_shared/secureCode.ts';");
    expect(src).toContain('return sixDigitCode();');
    const shared = readFileSync('supabase/functions/_shared/secureCode.ts', 'utf8');
    expect(shared).not.toContain('Math.random');
    expect(shared).toContain('crypto.getRandomValues(new Uint32Array(1))');
  });
  it('the code is always six digits, over many draws', () => {
    for (let i = 0; i < 20000; i++) expect(sixDigitCode()).toMatch(/^[1-9]\d{5}$/);
  });
  it('a value of 4,294,000,000 or more is drawn again', () => {
    expect(SIX_DIGIT_DRAW_LIMIT).toBe(4294000000);
    const values = [4294967295, 4294000000, 4293999999];
    const draw = vi.fn(() => values.shift() as number);
    expect(sixDigitCode(draw)).toBe(String(100000 + (4293999999 % 900000)));
    expect(draw).toHaveBeenCalledTimes(3);
  });
  it('the lowest and highest draws give the ends of the range', () => {
    expect(sixDigitCode(() => 0)).toBe('100000');
    expect(sixDigitCode(() => 899999)).toBe('999999');
    expect(sixDigitCode(() => 900000)).toBe('100000');
  });
});

describe('Brief 234 item 2: process-image limits what it builds and stores', () => {
  it('21 overlays are refused with 400; 20 pass', () => {
    expect(MAX_TEXT_OVERLAYS).toBe(20);
    expect(overlayRefusal(overlays(21))).toEqual({ status: 400, error: 'Too many text overlays' });
    expect(overlayRefusal(overlays(20))).toBeNull();
    expect(overlayRefusal(undefined)).toBeNull();
  });
  it('a 281-character overlay is refused with 400; 280 passes', () => {
    expect(MAX_OVERLAY_TEXT).toBe(280);
    expect(overlayRefusal(overlays(1, 'a'.repeat(281)))).toEqual({ status: 400, error: 'Overlay text too long' });
    expect(overlayRefusal([...overlays(3), ...overlays(1, 'a'.repeat(281))])).toEqual({ status: 400, error: 'Overlay text too long' });
    expect(overlayRefusal(overlays(1, 'a'.repeat(280)))).toBeNull();
  });
  it('an oversized finished file is refused with 413; one at the limit passes', () => {
    expect(PROCESSED_SVG_MAX_BYTES).toBe(Math.ceil(MEMBER_IMAGE_MAX_BYTES * 4 / 3) + 262144);
    expect(processedSizeRefusal(PROCESSED_SVG_MAX_BYTES + 1)).toEqual({ status: 413, error: 'Processed image too large' });
    expect(processedSizeRefusal(PROCESSED_SVG_MAX_BYTES)).toBeNull();
  });
  it('both checks mark the row failed and sit before the upload', () => {
    const src = fn('process-image');
    const overlay = src.indexOf('const overlayCheck = overlayRefusal(studioEdits?.textOverlays);');
    const size = src.indexOf('const sizeCheck = processedSizeRefusal(svgContent.byteLength);');
    const upload = src.indexOf("method: 'PUT'");
    expect(overlay).toBeGreaterThan(src.indexOf('const imageCheck = checkImageBytes('));
    expect(overlay).toBeLessThan(src.indexOf('const processedSvg = generateProcessedSvg({'));
    expect(size).toBeGreaterThan(src.indexOf('const svgContent = new TextEncoder().encode(processedSvg);'));
    expect(size).toBeLessThan(upload);
    expect(src.indexOf('return refuse(overlayCheck.status, overlayCheck.error);')).toBeLessThan(upload);
    expect(src.indexOf('return refuse(sizeCheck.status, sizeCheck.error);')).toBeLessThan(upload);
    expect(src).toContain(".update({ processing_status: 'failed', processing_error: overlayCheck.error })");
    expect(src).toContain(".update({ processing_status: 'failed', processing_error: sizeCheck.error })");
  });
});

describe('Brief 234 item 3a: the Insights page asks for the funnel only for a member who may view it', () => {
  const draw = () => render(<MemoryRouter initialEntries={['/business/biz/insights']}><Routes><Route path="/business/:id/insights" element={<BusinessInsightsPageV2 />} /></Routes></MemoryRouter>);
  const waiting = { data: undefined, isError: false, isFetched: false, isPlaceholderData: false, error: null };
  beforeEach(() => {
    h.funnelArgs.mockClear(); h.navigate.mockClear();
    h.business = { data: { id: 'biz-id', name: 'Hartwell Heath Golf Club', club_id: 'club' }, isLoading: false };
    h.funnel = waiting; h.insights = waiting; h.postDays = waiting; h.reach = waiting; h.engagement = waiting;
    h.followers = waiting; h.audience = waiting; h.reviews = waiting; h.course = waiting;
  });
  afterEach(cleanup);

  it('a non-member: undefined is passed, never the business id', () => {
    h.membership = { data: { role: null, canViewInsights: false }, isLoading: false, isFetched: true };
    draw();
    expect(h.funnelArgs).toHaveBeenCalled();
    expect(h.funnelArgs.mock.calls.every(([id]) => id === undefined)).toBe(true);
    expect(h.navigate).toHaveBeenCalledWith('/business/biz', { replace: true });
  });
  it('membership still loading: undefined is passed', () => {
    h.membership = { data: undefined, isLoading: true, isFetched: false };
    draw();
    expect(h.funnelArgs.mock.calls.every(([id]) => id === undefined)).toBe(true);
  });
  it('a member who may view Insights: the business id is passed, with the period', () => {
    h.membership = { data: { role: 'owner', canViewInsights: true, canManage: true }, isLoading: false, isFetched: false };
    draw();
    expect(h.funnelArgs).toHaveBeenCalledWith('biz-id', 30);
    expect(h.navigate).not.toHaveBeenCalled();
  });
});

describe('Brief 234 item 3b: the business editor asks for the funnel only for a member who may view it', () => {
  const draw = () => render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/business/fairway-slug/edit']}>
        <Routes><Route path="/business/:id/edit" element={<BusinessProfileEditor />} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  beforeEach(() => {
    h.funnelArgs.mockClear(); h.navigate.mockClear();
    h.business = { data: { id: 'biz-id', name: 'Fairway Coffee', category: 'Restaurant / Cafe', country: 'England', is_verified: false, club_id: null, description: '', founded_year: null, address_label: '', address_line1: '', city: 'Sevenoaks', location: '', lat: null, lng: null, phone: '', email: '', website: '', booking_url: '', primary_action: null, show_opening_hours: false, opening_hours: null, amenities: [], social_links: {}, logo_url: null, cover_image_url: null }, isLoading: false, error: null, refetch: vi.fn() };
    h.funnel = { isSuccess: false };
  });
  afterEach(cleanup);

  it('a non-member: undefined is passed, never the route slug or business id', () => {
    h.membership = { data: { role: null, canViewInsights: false }, isLoading: false };
    draw();
    expect(h.funnelArgs).toHaveBeenCalled();
    expect(h.funnelArgs.mock.calls.every(([id]) => id === undefined)).toBe(true);
  });
  it('an editor without Insights access: undefined is passed', () => {
    h.membership = { data: { role: 'editor', canViewInsights: false }, isLoading: false };
    draw();
    expect(h.funnelArgs.mock.calls.every(([id]) => id === undefined)).toBe(true);
  });
  it('a member who may view Insights: the business id is passed, not the route slug', () => {
    h.membership = { data: { role: 'owner', canViewInsights: true }, isLoading: false };
    draw();
    expect(h.funnelArgs).toHaveBeenCalledWith('biz-id', 30);
  });
});
