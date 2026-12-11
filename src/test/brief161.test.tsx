/** Brief 161 — Request a course sheet, resolution ids and live-course notifications. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { I18nextProvider, initReactI18next } from 'react-i18next';
import i18next, { type i18n as I18nInstance } from 'i18next';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import courseCopy from '@/locales/en/courses.json';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';

const h = vi.hoisted(() => ({
  invoke: vi.fn(),
  update: vi.fn(),
}));

vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  chain.select = vi.fn(() => chain);
  chain.update = h.update;
  chain.eq = vi.fn(async () => ({ data: null, error: null }));
  chain.order = vi.fn(async () => ({ data: [], error: null }));
  chain.in = vi.fn(async () => ({ data: [], error: null }));
  return {
    SUPABASE_URL: 'https://example.supabase.co',
    supabase: {
      from: vi.fn(() => chain),
      functions: { invoke: h.invoke },
      auth: { getUser: vi.fn(async () => ({ data: { user: { id: 'admin-1' } }, error: null })) },
      rpc: vi.fn(async () => ({ data: null, error: null })),
    },
  };
});
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/components/ui/DiscardDraftDialog', () => ({ DiscardDraftDialog: () => null }));

import { RequestCourseSheet } from '@/components/courses/RequestCourseSheet';
import { useCourseRequests } from '@/features/admin/hooks/useCourseRequests';
import { ACT, KindIcons, resolveKind } from '@/features/activity-v2/components/ledgerKinds';
import { getActivityLink } from '@/features/activity-v2/utils/activityLinks';
import { routeForNotif } from '../../supabase/functions/_shared/notifRoute';

let i18n: I18nInstance;
beforeAll(async () => {
  i18n = i18next.createInstance();
  await i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    resources: { en: { courses: courseCopy } },
    interpolation: { escapeValue: false },
    returnNull: false,
  });
});

beforeEach(() => {
  h.invoke.mockReset();
  h.update.mockReset();
  h.invoke.mockResolvedValue({ data: { ok: true, id: 'request-1' }, error: null });
  h.update.mockImplementation(() => ({
    eq: vi.fn(async () => ({ data: null, error: null })),
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return <QueryClientProvider client={qc}><I18nextProvider i18n={i18n}>{children}</I18nextProvider></QueryClientProvider>;
}

function mountSheet(props: Partial<React.ComponentProps<typeof RequestCourseSheet>> = {}) {
  const onOpenChange = vi.fn();
  const view = render(<Wrapper><RequestCourseSheet open onOpenChange={onOpenChange} {...props} /></Wrapper>);
  return { ...view, onOpenChange };
}

function fillCourse(note = '') {
  fireEvent.change(screen.getByLabelText('Course name'), { target: { value: 'Orsett' } });
  fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Orsett, Essex, England' } });
  if (note) fireEvent.change(screen.getByLabelText(/Note/), { target: { value: note } });
}

function activityRow(over: Partial<ActivityFeedRowV2> = {}): ActivityFeedRowV2 {
  return {
    notif_id: 'n1', notif_type: 'course_request_approved', created_at: '2026-12-11T12:00:00Z', is_read: false,
    message: 'Orsett is now on clbhouz.', title: 'Your course is live', entity_id: null, entity_type: null,
    data: null, actor_user_id: null, actor_username: null, actor_display_name: null, actor_avatar_url: null,
    actor_kind: null, actor_route_id: null, liker_avatar_urls: [], target_course_name: null,
    target_course_image: null, target_poster_url: null, target_review_rating: null, ...over,
  };
}

describe('Brief 161 sheet', () => {
  it('renders the course header, lede, labels and both placeholders', () => {
    mountSheet();
    expect(screen.getByRole('heading', { name: 'Request a course' })).toHaveAttribute('id', 'request-course-title');
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
    expect(screen.getByText("Can't find it? Tell us the name and where it is, and we'll add it to clbhouz.")).toBeTruthy();
    expect(screen.getByLabelText('Course name')).toBeTruthy();
    expect(screen.getByLabelText('Location')).toHaveAttribute('placeholder', 'Town, region, country');
    expect(screen.getByLabelText(/Note/)).toHaveAttribute('placeholder', 'New course, other name, anything that helps');
  });

  it('uses the signed-off home-club words', () => {
    mountSheet({ homeClub: true });
    expect(screen.getByRole('heading', { name: 'Request your club' })).toBeTruthy();
    expect(screen.getByText("Can't find your club? Tell us the name and where it is. We'll add it and make it your home club.")).toBeTruthy();
    expect(screen.getByLabelText('Club name')).toBeTruthy();
    expect(screen.getByLabelText(/Note/)).toHaveAttribute('placeholder', 'New club, other name, anything that helps');
    expect(screen.getByRole('button', { name: 'Request club' })).toBeTruthy();
  });

  it('stays quiet until name and location contain non-space text, then becomes white', () => {
    mountSheet();
    const button = screen.getByRole('button', { name: 'Request course' });
    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ background: 'rgba(248,250,252,0.1)' });
    fireEvent.change(screen.getByLabelText('Course name'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Essex' } });
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Course name'), { target: { value: 'Orsett' } });
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: '   ' } });
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Essex' } });
    expect(button).toBeEnabled();
    expect(button).toHaveStyle({ background: '#F8FAFC', color: '#0A0A0C' });
  });

  it('locks fields and Close while Sending', async () => {
    let answer!: (value: unknown) => void;
    h.invoke.mockReturnValue(new Promise((resolve) => { answer = resolve; }));
    const { onOpenChange } = mountSheet();
    fillCourse();
    fireEvent.click(screen.getByRole('button', { name: 'Request course' }));
    expect(await screen.findByRole('button', { name: 'Sending' })).toBeDisabled();
    expect(screen.getByLabelText('Course name')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Location')).toHaveAttribute('readonly');
    expect(screen.getByLabelText(/Note/)).toHaveAttribute('readonly');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).not.toHaveBeenCalled();
    answer({ data: { ok: true }, error: null });
    expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeTruthy();
  });

  it('shows one app-English failure, preserves typed values and clears on edit', async () => {
    h.invoke.mockResolvedValue({ data: null, error: { message: 'Edge Function returned a non-2xx status code' } });
    mountSheet();
    fillCourse('Sometimes listed as Orsett GC');
    fireEvent.click(screen.getByRole('button', { name: 'Request course' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't send that. Check your connection and try again.");
    expect(screen.queryAllByRole('alert')).toHaveLength(1);
    expect(screen.queryByText(/non-2xx/)).toBeNull();
    expect(screen.getByLabelText('Course name')).toHaveValue('Orsett');
    expect(screen.getByLabelText('Location')).toHaveValue('Orsett, Essex, England');
    expect(screen.getByLabelText(/Note/)).toHaveValue('Sometimes listed as Orsett GC');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Note/), { target: { value: 'Edited' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows Request sent with the exact submitted receipt', async () => {
    mountSheet();
    fillCourse('Sometimes listed as Orsett Golf Club');
    fireEvent.click(screen.getByRole('button', { name: 'Request course' }));
    expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeTruthy();
    expect(screen.getByText("Thanks. We'll let you know as soon as it's live on clbhouz.")).toBeTruthy();
    const receipt = document.querySelector('[data-request-course-receipt]') as HTMLElement;
    expect(receipt).toHaveTextContent('You asked for');
    expect(receipt).toHaveTextContent('Orsett');
    expect(receipt).toHaveTextContent('Orsett, Essex, England');
    expect(receipt).toHaveTextContent('Sometimes listed as Orsett Golf Club');
    expect(h.invoke).toHaveBeenCalledWith('request-course', { body: { course_name: 'Orsett', location: 'Orsett, Essex, England', note: 'Sometimes listed as Orsett Golf Club', home_club: undefined } });
  });

  it('shows the home-club success body and Your club receipt', async () => {
    mountSheet({ homeClub: true });
    fireEvent.change(screen.getByLabelText('Club name'), { target: { value: 'Wilmslow Golf Club' } });
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Wilmslow, Cheshire, England' } });
    fireEvent.click(screen.getByRole('button', { name: 'Request club' }));
    expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeTruthy();
    expect(screen.getByText("We'll add Wilmslow Golf Club and make it your home club. Until then it shows as pending on your profile.")).toBeTruthy();
    expect(document.querySelector('[data-request-course-receipt]')).toHaveTextContent('Your club');
  });

  it('shows Already requested without a receipt or the server duplicate message', async () => {
    h.invoke.mockResolvedValue({ data: { ok: true, duplicate: true, message: 'Raw duplicate text' }, error: null });
    mountSheet();
    fillCourse();
    fireEvent.click(screen.getByRole('button', { name: 'Request course' }));
    expect(await screen.findByRole('heading', { name: 'Already requested' })).toBeTruthy();
    expect(screen.getByText("Someone has already asked for Orsett. We'll let you know as soon as it's live too.")).toBeTruthy();
    expect(document.querySelector('[data-request-course-receipt]')).toBeNull();
    expect(screen.queryByText('Raw duplicate text')).toBeNull();
  });

  it('shows the note counter at 450 and applies all three length limits', () => {
    mountSheet();
    expect(screen.getByLabelText('Course name')).toHaveAttribute('maxlength', '200');
    expect(screen.getByLabelText('Location')).toHaveAttribute('maxlength', '300');
    const note = screen.getByLabelText(/Note/);
    expect(note).toHaveAttribute('maxlength', '500');
    fireEvent.change(note, { target: { value: 'x'.repeat(449) } });
    expect(document.querySelector('[data-request-course-note-count]')).toBeNull();
    fireEvent.change(note, { target: { value: 'x'.repeat(450) } });
    expect(document.querySelector('[data-request-course-note-count]')).toHaveTextContent('450 / 500');
  });

  it('uses visualViewport to lift the sheet and keeps only the fields scrolling', async () => {
    const viewport = new EventTarget() as EventTarget & { height: number; offsetTop: number };
    viewport.height = 500;
    viewport.offsetTop = 0;
    vi.stubGlobal('innerHeight', 800);
    vi.stubGlobal('visualViewport', viewport);
    mountSheet();
    const sheet = await waitFor(() => {
      const el = document.querySelector('[data-sheet-canon]') as HTMLElement;
      expect(el.style.bottom).toBe('300px');
      return el;
    });
    expect(sheet.style.borderTopLeftRadius).toBe('24px');
    expect(document.querySelector<HTMLElement>('[data-request-course-fields]')?.style.overflowY).toBe('auto');
    expect(document.querySelector<HTMLElement>('[data-request-course-footer]')?.style.paddingBottom).toBe('12px');
  });

  it('closes Done without asking to discard the sent request', async () => {
    const { onOpenChange } = mountSheet();
    fillCourse();
    fireEvent.click(screen.getByRole('button', { name: 'Request course' }));
    const done = await screen.findByRole('button', { name: 'Done' });
    fireEvent.click(done);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('Brief 161 admin resolution', () => {
  it.each([
    ['added', 'course-added'],
    ['duplicate', 'course-existing'],
  ] as const)('writes resolved_course_id for %s', async (status, courseId) => {
    const { result } = renderHook(() => useCourseRequests(), { wrapper: Wrapper });
    await result.current.resolveCourseRequest.mutateAsync({ id: 'request-1', status, courseId });
    expect(h.update).toHaveBeenCalledWith(expect.objectContaining({ status, resolved_course_id: courseId }));
  });

  it.each(['rejected', 'pending'] as const)('writes a null resolved_course_id for %s', async (status) => {
    const { result } = renderHook(() => useCourseRequests(), { wrapper: Wrapper });
    await result.current.resolveCourseRequest.mutateAsync({ id: 'request-1', status, courseId: 'ignored-course' });
    expect(h.update).toHaveBeenCalledWith(expect.objectContaining({ status, resolved_course_id: null }));
  });

  it('PlainRequestResolver resolves with the created id and chosen existing id', () => {
    const src = readFileSync(process.cwd() + '/src/features/admin/pages/InboxPage.tsx', 'utf8');
    expect(src).toContain("onOpenExisting={(id) => {");
    expect(src).toContain("void resolve('duplicate', id).catch(() => {});");
    expect(src).toContain('onCreated={async (created) => {');
    expect(src).toContain("await resolve('added', created.id);");
    expect(src).toContain("onClick={() => { void resolve('rejected').catch(() => {}); }}");
  });

  it('RequestActions resolves with the created id and chosen existing id', () => {
    const src = readFileSync(process.cwd() + '/src/features/admin/components/InboxQueueRow.tsx', 'utf8');
    expect(src).toContain("onOpenExisting={(id) => { setCreateOpen(false); void resolve('duplicate', id).catch(() => {}); }}");
    expect(src).toContain('onCreated={async (created) => {');
    expect(src).toContain("try { await resolve('added', created.id); return true; } catch { return false; }");
  });
});

describe('Brief 161 notification', () => {
  it('uses a green system BadgeCheck tile and never an actor avatar', () => {
    const spec = resolveKind(activityRow({ actor_user_id: 'someone', actor_avatar_url: 'https://img/actor.jpg' }));
    expect(spec).toMatchObject({ left: 'tile', right: 'none', isSystem: true, bold: 'course_name' });
    expect(spec.tile).toEqual({ icon: KindIcons.BadgeCheck, fg: ACT.GREEN, bg: ACT.GREEN_SOFT });
  });

  it('routes Activity to data.course_id', () => {
    expect(getActivityLink(activityRow({ data: { course_id: 'course-data' }, entity_id: 'course-entity' }))).toBe('/courses/course-data');
  });

  it('routes Activity to entity_id when data.course_id is absent', () => {
    expect(getActivityLink(activityRow({ entity_id: 'course-entity', entity_type: 'course' }))).toBe('/courses/course-entity');
  });

  it('routes push to data.course_id', () => {
    expect(routeForNotif({ notif_type: 'course_request_approved', data: { course_id: 'course-data' }, entity_id: 'course-entity' })).toBe('/courses/course-data');
  });

  it('routes push to entity_id when data.course_id is absent', () => {
    expect(routeForNotif({ notif_type: 'course_request_approved', entity_type: 'course', entity_id: 'course-entity' })).toBe('/courses/course-entity');
  });
});

describe('Brief 161 source contracts', () => {
  it('adds followers only in the plain dedupe branch with ignoreDuplicates', () => {
    const src = readFileSync(process.cwd() + '/supabase/functions/request-course/index.ts', 'utf8');
    const branches = src.slice(src.indexOf('    if (isClubCourse) {'), src.indexOf('    const { data: inserted'));
    expect(branches.match(/\.select\("id"\)/g)).toHaveLength(2);
    expect(branches.match(/\.select\("id, requested_by"\)/g)).toHaveLength(1);
    expect(branches.match(/\.from\("course_request_followers"\)/g)).toHaveLength(1);
    expect(branches).toContain('{ onConflict: "request_id,user_id", ignoreDuplicates: true }');
    expect(branches).toContain('if (match.requested_by !== user.id)');
    expect(branches.indexOf('.from("course_request_followers")')).toBeGreaterThan(branches.indexOf('    } else {'));
  });

  it('contains no amber in RequestCourseSheet', () => {
    const src = readFileSync(process.cwd() + '/src/components/courses/RequestCourseSheet.tsx', 'utf8');
    expect(src).not.toMatch(/#F7931E/i);
  });

  it('already carries the generated resolved-course and follower types', () => {
    const src = readFileSync(process.cwd() + '/src/integrations/supabase/types.ts', 'utf8');
    expect(src).toContain('course_request_followers: {');
    expect(src.match(/resolved_course_id\??: string \| null/g)?.length).toBeGreaterThanOrEqual(3);
  });
});
