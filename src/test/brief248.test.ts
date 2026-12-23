/** Brief 248 — Honours live: Top coach and golfer status wording with no
 *  quarter, the club welcome sheet for a claimed course, the audio-proxy key
 *  rule and the Discover timing messages. Wording is Ben's, signed off 23 Dec.
 *  No JSX so the file keeps the name the brief gives it. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({
  SUPABASE_URL: 'https://example.supabase.co',
  supabase: {
    rpc: () => Promise.resolve({ data: null, error: null }),
    auth: { getSession: () => Promise.resolve({ data: { session: null }, error: null }), getUser: () => Promise.resolve({ data: { user: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  },
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: () => Promise.resolve() } }));

import { TopCoachLine } from '@/features/top-coach/TopCoachLine';
import { TopCoachCard } from '@/features/top-coach/TopCoachCard';
import { TopCoachChecklist } from '@/features/top-coach/TopCoachChecklist';
import { VISITOR_NOTE, checklistEyebrow, heroLine, ownNote, trackNote } from '@/features/top-coach/topCoachRules';
import type { CoachStatus } from '@/features/top-coach/coachStatusTypes';
import { SOURCE_LINE } from '@/features/status/statusRules';
import { CourseStatusMoment } from '@/features/course-status/CourseStatusMoment';
import { momentClaimed, momentCourse } from '@/features/course-status/courseStatusRules';
import type { UnseenCourseStatus } from '@/features/course-status/courseStatusTypes';
import { AUDIO_KEY_MAX_CHARS, invalidAudioKey } from '../../supabase/functions/audio-proxy/audioKey';
import { timingMessageOriginAllowed } from '@/utils/discoverTimeline';

const e = React.createElement;
const noop = () => {};
function mount(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(e(QueryClientProvider, { client }, e(MemoryRouter, null, node)));
}
const q = (sel: string) => document.querySelector<HTMLElement>(sel);
const qa = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const text = (sel: string) => q(sel)?.textContent ?? null;

/* The read still sends its quarter fields; nothing may print them. */
const HELD: CoachStatus = {
  visible: true, own: true, coach: true, held: true, quarter: '2027-Q1', quarter_label: 'January to March 2027', next_check: '2027-04-01',
  measured: 13, improved: 12, improved_pct: 92.3, average_change: -5.4,
  started: '2026-01-01', first_quarter_label: 'January to March 2027', next_quarter_label: 'April to June', on_track: true,
  checks: [
    { key: 'measured', label: 'Golfers with a measured change', need: '5 needed', value_text: '13', met: true },
    { key: 'improved', label: 'Improved', need: '60% needed', value_text: '12 of 13', met: true },
  ],
};
const QUARTER_WORDS = /January to March|April to June|2027|Next check|quarter/i;

afterEach(() => { cleanup(); });

describe('Brief 248 §1 Top coach is live', () => {
  it('the hero line reads exactly "Top coach", whatever quarter the read sends', () => {
    expect(heroLine(HELD)).toBe('Top coach');
    mount(e(TopCoachLine, { status: HELD, onOpen: noop }));
    expect(text('[data-top-coach-line] .tc-line-text')).toBe('Top coach');
    expect(q('[data-top-coach-line]')!.getAttribute('aria-label')).toBe('Top coach. What this means');
  });
  it('the card, own view: the new body, your figure in the brand colour and the live note', async () => {
    mount(e(TopCoachCard, { status: HELD, own: true, firstName: 'Tom', onClose: noop, onSeeResults: noop }));
    await waitFor(() => expect(q('[data-top-coach-card]')).not.toBeNull());
    expect(text('[data-top-coach-body]')).toBe('Over the last 12 months, 12 of the 13 golfers you coached improved, by 5.4 on average.');
    expect(q('[data-top-coach-body] b')!.className).toBe('tc-own');
    expect(text('[data-top-coach-body] b')).toBe('5.4');
    expect(text('[data-top-coach-note]')).toBe('Checked live against the last 12 months. Keep both to stay Top coach.');
    expect(ownNote(HELD)).toBe('Checked live against the last 12 months. Keep both to stay Top coach.');
    expect(ownNote({ ...HELD, next_check: null })).toBe('Checked live against the last 12 months. Keep both to stay Top coach.');
    expect(q('[data-top-coach-card]')!.textContent).not.toMatch(QUARTER_WORDS);
  });
  it("the card, visitor's view: their name, white figures and the visitor note", async () => {
    mount(e(TopCoachCard, { status: { ...HELD, own: false }, own: false, firstName: 'Tom', onClose: noop, onSeeResults: noop }));
    await waitFor(() => expect(q('[data-top-coach-card]')).not.toBeNull());
    expect(text('[data-top-coach-body]')).toBe('Tom is a Top coach. Over the last 12 months, 12 of the 13 golfers they coached improved, by 5.4 on average.');
    expect(qa('[data-top-coach-body] b').map((b) => b.textContent)).toEqual(['Top coach', '5.4']);
    expect(q('[data-top-coach-card] .tc-own')).toBeNull();
    expect(text('[data-top-coach-note]')).toBe(VISITOR_NOTE);
    expect(VISITOR_NOTE).toBe("Every coach on clbhouz is checked live against the last 12 months. A golfer's change comes from their official handicap record while they were coached.");
    expect(q('[data-top-coach-card]')!.textContent).not.toMatch(QUARTER_WORDS);
  });
  it('the checklist eyebrow always reads "Top coach · Checked live"', () => {
    expect(checklistEyebrow(HELD)).toBe('Top coach · Checked live');
    expect(checklistEyebrow({ ...HELD, held: false, next_check: null })).toBe('Top coach · Checked live');
    mount(e(TopCoachChecklist, { status: HELD, onAddGolfer: noop }));
    expect(text('[data-top-coach-checklist] .ov48-kicker')).toBe('Top coach · Checked live');
  });
  it('the track line shows only when held and on track', () => {
    expect(trackNote(HELD)).toBe("Both met: you're a Top coach.");
    expect(trackNote({ ...HELD, held: false })).toBeNull();
    expect(trackNote({ ...HELD, on_track: false })).toBeNull();
    expect(trackNote({ ...HELD, held: false, on_track: false })).toBeNull();
    expect(trackNote({ ...HELD, on_track: null })).toBeNull();
    mount(e(TopCoachChecklist, { status: HELD, onAddGolfer: noop }));
    expect(text('[data-top-coach-track]')).toBe("Both met: you're a Top coach.");
    cleanup();
    mount(e(TopCoachChecklist, { status: { ...HELD, held: false }, onAddGolfer: noop }));
    expect(q('[data-top-coach-track]')).toBeNull();
    cleanup();
    mount(e(TopCoachChecklist, { status: { ...HELD, on_track: false }, onAddGolfer: noop }));
    expect(q('[data-top-coach-track]')).toBeNull();
  });
  it('no quarter is written anywhere in the Top coach rules or card', () => {
    for (const file of ['topCoachRules.ts', 'TopCoachCard.tsx', 'TopCoachLine.tsx', 'TopCoachChecklist.tsx']) {
      const src = readFileSync(`src/features/top-coach/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      expect(src, file).not.toMatch(/quarter_label|next_check|next_quarter_label|On track to/);
    }
  });
});

describe('Brief 248 §2 golfer status is live', () => {
  it('the source line is the signed-off wording', () => {
    expect(SOURCE_LINE).toBe("Lines move live as members join and handicaps change. Men and women are ranked separately. Pros aren't ranked.");
  });
});

describe('Brief 248 §3 the club welcome sheet', () => {
  const EVENT: UnseenCourseStatus = { event_id: 'ev-1', course_id: 'c-rsg', course_name: "Royal St George's Golf Club", business_id: 'b-rsg', club_name: "Royal St George's", tier: 'top5', pct: '5%', place: 14, pool: 285, window_months: 12 };
  const sheet = (event: UnseenCourseStatus) => mount(e(CourseStatusMoment, { event, onClose: noop, onSee: noop }));
  const chrome = () => [text('[data-course-status-moment] h3'), q('[data-course-status-moment] .st-top [data-status-plate]')!.getAttribute('data-status-plate'), qa('[data-course-status-moment] .hon-btn').map((b) => b.textContent)];

  it("reason 'claimed': the course's place, in the course card's short name", async () => {
    sheet({ ...EVENT, reason: 'claimed' });
    await waitFor(() => expect(q('[data-course-status-moment]')).not.toBeNull());
    expect(text('[data-course-status-body]')).toBe("Royal St George's is 14th of the 285 courses golfers rated on clbhouz in the last 12 months.");
    expect(text('[data-course-status-body] b')).toBe('14th of the 285 courses');
    expect(chrome()).toEqual(["Royal St George's is Top 5%", 'top5', ['Share', 'See Insights']]);
    expect(momentClaimed({ reason: 'claimed' })).toBe(true);
    expect(momentCourse({ course_name: "Royal St George's Golf Club" })).toBe("Royal St George's");
  });
  it.each([['moved', { reason: 'moved' as const }], ['missing', {}], ['null', { reason: null }]])("reason %s: the body is exactly as before", async (_label, extra) => {
    sheet({ ...EVENT, ...extra });
    await waitFor(() => expect(q('[data-course-status-moment]')).not.toBeNull());
    expect(text('[data-course-status-body]')).toBe('A new rating moved your course to 14th of the 285 courses rated on clbhouz in the last 12 months.');
    expect(text('[data-course-status-body] b')).toBe('14th of the 285 courses');
    expect(chrome()).toEqual(["Royal St George's is Top 5%", 'top5', ['Share', 'See Insights']]);
  });
});

describe('Brief 248 §4 audio-proxy keys', () => {
  it.each([['../x.mp3'], ['/x.mp3'], ['x.txt'], ['a\\b.mp3'], [`${'a'.repeat(596)}.mp3`], ['tracks/a..b.mp3'], ['tracks/sóng.mp3'], ['tracks/song?.mp3'], ['tracks/song'], ['']])('refuses %s', (key) => {
    expect(invalidAudioKey(key)).toBe(true);
  });
  it('the long key is 600 characters, over the 512 limit', () => {
    expect(`${'a'.repeat(596)}.mp3`.length).toBe(600);
    expect(AUDIO_KEY_MAX_CHARS).toBe(512);
    expect(invalidAudioKey(`${'a'.repeat(508)}.mp3`)).toBe(false);
    expect(invalidAudioKey(`${'a'.repeat(509)}.mp3`)).toBe(true);
  });
  it.each([['tracks/song one.mp3'], ['a.MP3'], ['x/y_z-1.m4a'], ['a.aac'], ['a.wav'], ['a.ogg']])('accepts %s', (key) => {
    expect(invalidAudioKey(key)).toBe(false);
  });
  it('the function refuses with 400 "Invalid key" after the caller check and before anything is fetched', () => {
    const src = readFileSync('supabase/functions/audio-proxy/index.ts', 'utf8');
    const gate = src.indexOf('if (adminDenied) return adminDenied;');
    const check = src.indexOf('if (invalidAudioKey(r2Key)) {');
    expect(gate).toBeGreaterThan(-1);
    expect(check).toBeGreaterThan(gate);
    expect(check).toBeLessThan(src.indexOf('await fetch('));
    expect(src.slice(check, check + 200)).toContain("JSON.stringify({ error: 'Invalid key' })");
    expect(src.slice(check, check + 200)).toContain('status: 400');
  });
});

describe('Brief 248 §5 the Discover timing messages', () => {
  const send = (origin: string, action = 'enable') => window.dispatchEvent(new MessageEvent('message', { origin, data: { type: '__DISCOVER_TIMING__', action } }));
  beforeEach(() => { localStorage.removeItem('DEBUG_DISCOVER_TIMING'); });

  it('a foreign origin is refused; this page and the Lovable editor are heard', () => {
    const self = window.location.origin;
    for (const origin of ['https://evil.example', 'http://lovable.dev', 'http://x.lovable.app', 'https://lovable.dev.evil.example', 'https://notlovable.dev', 'https://evillovable.app', 'null', '']) {
      expect(timingMessageOriginAllowed(origin, self), origin).toBe(false);
    }
    for (const origin of [self, 'https://lovable.dev', 'https://x.lovable.dev', 'https://id-preview--abc.lovable.app', 'https://abc.lovableproject.com']) {
      expect(timingMessageOriginAllowed(origin, self), origin).toBe(true);
    }
  });
  it('in development the listener acts on its own origin and ignores a foreign one', () => {
    expect(import.meta.env.DEV).toBe(true);
    send('https://evil.example');
    expect(localStorage.getItem('DEBUG_DISCOVER_TIMING')).toBeNull();
    send(window.location.origin);
    expect(localStorage.getItem('DEBUG_DISCOVER_TIMING')).toBe('true');
    send('https://evil.example', 'disable');
    expect(localStorage.getItem('DEBUG_DISCOVER_TIMING')).toBe('true');
  });
  it('outside development no listener is registered', async () => {
    vi.resetModules();
    vi.stubEnv('DEV', false);
    const add = vi.spyOn(window, 'addEventListener');
    try {
      await import('@/utils/discoverTimeline');
      expect(add.mock.calls.filter((c) => c[0] === 'message')).toHaveLength(0);
    } finally {
      add.mockRestore();
      vi.unstubAllEnvs();
      vi.resetModules();
    }
    const src = readFileSync('src/utils/discoverTimeline.ts', 'utf8');
    expect(src).toContain("if (import.meta.env.DEV) window.addEventListener('message', (event) => {");
    expect(src.match(/addEventListener\('message'/g)).toHaveLength(1);
  });
});
