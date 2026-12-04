/** Brief 104: coach avatar matches the head-to-head faces; head-to-head row fits with one chevron. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: async (name: string) => ({ data: name === 'get_member_coach' ? { kind: 'business', business_id: 'academy', name: 'Kestrel', logo_url: null, slug: 'kestrel' } : null, error: null }) } }));
vi.mock('@/lib/whs/hooks', () => ({ useSharedRounds: () => ({ data: { shared_rounds_count: 3 } }) }));
vi.mock('@/components/profile/handicap/whs/sections/compare/useCompareIdentities', () => ({ useCompareIdentities: () => ({ data: { me: { name: 'Me Golfer', avatarUrl: null }, them: { name: 'Billy Drummond', avatarUrl: null } } }) }));
import { CoachProfileLine } from '@/features/coach/BusinessCoachCards';
import { HeadToHeadEntryRow } from '@/components/profile/handicap/whs/sections/compare/HeadToHeadEntryRow';

const css = readFileSync('src/components/profile/overview/profile98.css', 'utf8');
const mount = (node: React.ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
afterEach(() => cleanup());

describe('Brief 104', () => {
  it('coach avatar is the head-to-head face: 30x32, 34% radius, 2px border, no hairline ring', async () => {
    const { container } = mount(<CoachProfileLine profileUserId="golfer" viewerId="me" />);
    const face = await waitFor(() => { const f = container.querySelector('[data-coach-face]') as HTMLElement; if (!f) throw new Error('no face'); return f; });
    expect(face.style.width).toBe('30px');
    expect(face.style.height).toBe('32px');
    expect(face.style.borderRadius).toBe('34%');
    expect(face.style.border).toMatch(/^2px solid/);
    expect(container.querySelector('[data-hairline-ring], .hairline-ring')).toBeNull();
    expect(container.querySelector('[data-coach-profile]')!.querySelectorAll('[data-coach-face]')).toHaveLength(1);
  });
  it('overview head-to-head row has exactly one chevron reading "Compare ›"', () => {
    const { container } = render(<div className="pf98-compare"><HeadToHeadEntryRow viewerUserId="me" memberUserId="them" memberFirstName="Billy" viewerIndex={2} memberIndex={5} /></div>);
    const row = container.querySelector('[data-hh-entry]') as HTMLElement;
    expect((row.textContent ?? '').split('›')).toHaveLength(2);
    expect((row.lastElementChild as HTMLElement).textContent).toBe('Compare ›');
    expect(css).not.toMatch(/content:\s*'›'/);
  });
  it('head-to-head row fits its container: gutters come from container padding, not row margins', () => {
    const { container } = render(<div className="pf98-compare"><HeadToHeadEntryRow viewerUserId="me" memberUserId="them" memberFirstName="Billy" viewerIndex={2} memberIndex={5} /></div>);
    const row = container.querySelector('[data-hh-entry]') as HTMLElement;
    expect(row.style.width).toBe('100%');
    expect(row.style.marginLeft).toBe('');
    expect(row.style.marginRight).toBe('');
    expect(css).toMatch(/\.pf98-compare\s*\{\s*padding:\s*0 16px;?\s*\}/);
    expect(css).not.toMatch(/\.pf98-compare[^{]*\[data-hh-entry\][^{]*\{[^}]*margin/);
  });
  it('profile98.css drops the fighting compare rules and the coach 24px override', () => {
    expect(css).not.toContain('[data-hh-entry][data-hh-entry]');
    expect(css).not.toMatch(/\[data-hh-entry-line\]\s*\{\s*display:\s*none/);
    expect(css).not.toMatch(/\.pf98-compare \[data-hh-entry\] b \{/);
    expect(css).not.toMatch(/span:last-child/);
    expect(css).not.toMatch(/\[data-hh-entry-face\]\s*\{/);
    expect(css).not.toMatch(/coach-profile-line > div/);
    expect(css).toContain(".pf98-compare [data-hh-entry] b::after { content:', head to head'; }");
  });
});
