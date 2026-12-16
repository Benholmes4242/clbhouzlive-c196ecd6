/**
 * Brief 209: the "Can't find" course request, without amber.
 * Structure, rules and locale keys only: no translated words are asserted.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The standard mock (t returns defaultValue or ''), which also records each
// key and its options so the checks can name the key a line was read from.
const tr = vi.hoisted(() => ({ calls: [] as { key: string; opts?: Record<string, unknown> }[] }));
vi.mock('react-i18next', () => ({
  initReactI18next: { type: '3rdParty', init: () => {} },
  useTranslation: () => ({
    t: (k: string, o?: { defaultValue?: string }) => { tr.calls.push({ key: k, opts: o as Record<string, unknown> }); return o?.defaultValue ?? ''; },
  }),
}));

import { RequestCourseCTA } from '@/components/courses/RequestCourseCTA';
import { RequestCourseCTAV2 } from '@/features/search-v2/components/RequestCourseCTAV2';
import { closeRequestCourseSheet, useRequestCourseSheetState } from '@/components/courses/requestCourseSheetStore';

const INK = 'rgb(248, 250, 252)';
const ON_INK = 'rgb(10, 10, 12)';
const MUTE = 'rgba(248, 250, 252, 0.62)';
const AMBER = /#F7931E|247\s*,\s*147\s*,\s*30/i;
const keys = () => tr.calls.map(c => c.key);
const q = (sel: string) => document.querySelector(sel) as HTMLElement;
const SRC = readFileSync(join(process.cwd(), 'src/components/courses/RequestCourseCTA.tsx'), 'utf8');

function SheetProbe() {
  const s = useRequestCourseSheetState();
  return <output data-probe data-open={String(s.open)} data-prefill={s.prefillName ?? ''} data-home={String(!!s.homeClub)} />;
}

beforeEach(() => { tr.calls.length = 0; act(() => closeRequestCourseSheet()); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Brief 209 — no amber', () => {
  it.each([
    ['hero', <RequestCourseCTA variant="hero" prefillName="Tandjh" />],
    ['hero on a sheet, club', <RequestCourseCTA variant="hero" onSheet homeClub prefillName="Tandjh" />],
    ['hero with the retired light tone', <RequestCourseCTA variant="hero" tone="light" />],
    ['row', <RequestCourseCTA variant="row" />],
    ['button', <RequestCourseCTA variant="button" />],
    ['button with the default tone', <RequestCourseCTA />],
  ])('%s renders no amber colour', (_n, node) => {
    const { container } = render(node);
    expect(container.innerHTML).not.toMatch(AMBER);
  });
  it('the file holds no amber value or amber constant', () => {
    expect(SRC).not.toMatch(AMBER);
    expect(SRC).not.toMatch(/\bAMBER\b|HERO_[A-Z_]+|A\.AMBER/);
  });
  it('the light branch is gone: tone is never read', () => {
    expect(SRC).not.toMatch(/tone\s*===|const dark\b|dark \?/);
  });
});

describe('Brief 209 §1 — the tile', () => {
  it('reads the eyebrow from the one new key, styled as the section eyebrow', () => {
    render(<RequestCourseCTA variant="hero" />);
    expect(keys()).toContain('request.hero.eyebrow');
    const s = q('[data-request-eyebrow]').style;
    expect(s.fontSize).toBe('11px');
    expect(s.fontWeight).toBe('700');
    expect(s.letterSpacing).toBe('.16em');
    expect(s.textTransform).toBe('uppercase');
    expect(getComputedStyle(q('[data-request-eyebrow]')).color).toBe(MUTE);
  });
  it('without a query the title reads the plain headline key', () => {
    render(<RequestCourseCTA variant="hero" />);
    expect(keys()).toContain('request.hero.headline');
    expect(keys()).not.toContain('request.hero.headlineWithQuery');
  });
  it('with a query the title reads the query headline key and passes the query', () => {
    render(<RequestCourseCTA variant="hero" prefillName="  Tandjh " />);
    const call = tr.calls.find(c => c.key === 'request.hero.headlineWithQuery');
    expect(call?.opts?.query).toBe('Tandjh');
    expect(keys()).not.toContain('request.hero.headline');
  });
  it('a long query keeps the 24-character trim', () => {
    render(<RequestCourseCTA variant="hero" prefillName="Royal Tandjhborough and District Golf Club" />);
    const sent = String(tr.calls.find(c => c.key === 'request.hero.headlineWithQuery')?.opts?.query);
    expect(sent).toHaveLength(24);
    expect(sent.endsWith('…')).toBe(true);
    expect(sent.startsWith('Royal Tandjhborough and')).toBe(true);
  });
  it('a query of exactly 24 characters is not trimmed', () => {
    const exact = 'A'.repeat(24);
    render(<RequestCourseCTA variant="hero" prefillName={exact} />);
    expect(tr.calls.find(c => c.key === 'request.hero.headlineWithQuery')?.opts?.query).toBe(exact);
  });
  it('the title is 21px/700, tight, ink, and wraps with no clamp', () => {
    render(<RequestCourseCTA variant="hero" prefillName="Tandjh" />);
    const el = q('[data-request-title]');
    expect(el.style.fontSize).toBe('21px');
    expect(el.style.fontWeight).toBe('700');
    expect(el.style.letterSpacing).toBe('-.035em');
    expect(el.style.lineHeight).toBe('1.1');
    expect(el.style.marginTop).toBe('6px');
    expect(getComputedStyle(el).color).toBe(INK);
    expect(el.style.overflowWrap).toBe('anywhere');
    expect(el.style.whiteSpace).toBe('');
    expect(el.style.webkitLineClamp ?? '').toBe('');
    expect(el.style.overflow).toBe('');
  });
  it('the body reads the body key at 14px/1.45, muted', () => {
    render(<RequestCourseCTA variant="hero" />);
    expect(keys()).toContain('request.hero.body');
    const el = q('[data-request-body]');
    expect(el.style.fontSize).toBe('14px');
    expect(el.style.lineHeight).toBe('1.45');
    expect(el.style.marginTop).toBe('8px');
    expect(getComputedStyle(el).color).toBe(MUTE);
  });
  it('two facts sit under a hairline, each with its icon at 16px and 62% stroke', () => {
    render(<RequestCourseCTA variant="hero" />);
    const list = q('[data-request-facts]');
    expect(list.style.borderTop).toBe('1px solid rgba(255,255,255,.08)');
    expect(list.style.marginTop).toBe('16px');
    expect(list.style.paddingTop).toBe('14px');
    expect(list.style.display).toBe('grid');
    expect(list.style.gridTemplateColumns).toBe('minmax(0, 1fr)');
    expect(list.style.gap).toBe('10px');
    const rows = list.querySelectorAll('li');
    expect(rows).toHaveLength(2);
    expect(rows[0].querySelector('svg.lucide-zap')).not.toBeNull();
    expect(rows[1].querySelector('svg.lucide-bell')).not.toBeNull();
    rows.forEach(r => {
      const svg = r.querySelector('svg') as SVGElement;
      expect(svg.getAttribute('width')).toBe('16');
      expect(svg.getAttribute('stroke')).toBe('rgba(248,250,252,.62)');
      expect(svg.getAttribute('stroke-width')).toBe('2');
      expect((r as HTMLElement).style.fontSize).toBe('13.5px');
      expect((r as HTMLElement).style.gap).toBe('10px');
    });
    expect(keys()).toEqual(expect.arrayContaining(['request.hero.perkQuick', 'request.hero.perkNotify']));
  });
  it('the button is the white primary: 48px, radius 14, 15px/600, dark plus', () => {
    render(<RequestCourseCTA variant="hero" />);
    const b = q('[data-request-cta-primary]');
    expect(getComputedStyle(b).backgroundColor).toBe(INK);
    expect(getComputedStyle(b).color).toBe(ON_INK);
    expect(b.style.height).toBe('48px');
    expect(b.style.width).toBe('100%');
    expect(b.style.borderRadius).toBe('14px');
    expect(b.style.fontSize).toBe('15px');
    expect(b.style.fontWeight).toBe('600');
    expect(b.style.marginTop).toBe('18px');
    expect(b.style.gap).toBe('8px');
    const plus = b.querySelector('svg.lucide-plus') as SVGElement;
    expect(plus.getAttribute('width')).toBe('18');
    expect(plus.getAttribute('stroke')).toBe('#0A0A0C');
    expect(plus.getAttribute('stroke-width')).toBe('2.5');
    expect(keys()).toContain('request.hero.cta');
  });
  it('the club variant reads the club keys and none of the course ones', () => {
    render(<RequestCourseCTA variant="hero" homeClub />);
    expect(keys()).toEqual(expect.arrayContaining([
      'request.hero.eyebrow', 'request.hero.clubHeadline', 'request.hero.clubBody',
      'request.hero.perkQuick', 'request.hero.clubPerkNotify', 'request.hero.clubCta',
    ]));
    for (const k of ['request.hero.headline', 'request.hero.body', 'request.hero.perkNotify', 'request.hero.cta']) expect(keys()).not.toContain(k);
  });
  it('the club variant with a query reads the club query headline', () => {
    render(<RequestCourseCTA variant="hero" homeClub prefillName="Nowhere" />);
    expect(tr.calls.find(c => c.key === 'request.hero.clubHeadlineWithQuery')?.opts?.query).toBe('Nowhere');
  });
  it('off a sheet the card is #141418, full width, left-aligned, with no cap and no hairline', () => {
    render(<RequestCourseCTA variant="hero" />);
    const card = q('[data-request-cta="hero"]');
    expect(getComputedStyle(card).backgroundColor).toBe('rgb(20, 20, 24)');
    expect(card.style.maxWidth).toBe('');
    expect(card.style.width).toBe('100%');
    expect(card.className).not.toMatch(/mx-auto/);
    expect(card.style.borderRadius).toBe('20px');
    expect(card.style.padding).toBe('20px');
    expect(card.style.textAlign).toBe('left');
    expect(card.style.boxShadow).toBe('');
    expect(card.style.border).toBe('');
  });
  it('on a sheet the card is #232329 with the 6% inset hairline', () => {
    render(<RequestCourseCTA variant="hero" onSheet />);
    const card = q('[data-request-cta="hero"]');
    expect(getComputedStyle(card).backgroundColor).toBe('rgb(35, 35, 41)');
    expect(card.style.boxShadow).toBe('inset 0 0 0 1px rgba(255,255,255,.06)');
    expect(card.style.maxWidth).toBe('');
  });
  it('both tones render the same design', () => {
    const a = render(<RequestCourseCTA variant="hero" tone="light" prefillName="Tandjh" />).container.innerHTML;
    cleanup();
    const b = render(<RequestCourseCTA variant="hero" tone="dark" prefillName="Tandjh" />).container.innerHTML;
    expect(a).toBe(b);
  });
  it('the search overlay wrapper keeps 16px at each side around the card', () => {
    const { container } = render(<RequestCourseCTAV2 prefillName="Tandjh" />);
    const wrap = container.firstElementChild as HTMLElement;
    expect(wrap.style.paddingLeft).toBe('16px');
    expect(wrap.style.paddingRight).toBe('16px');
    expect(wrap.style.paddingTop).toBe('18px');
    expect(wrap.style.paddingBottom).toBe('24px');
    expect(wrap.querySelector('[data-request-cta="hero"]')).not.toBeNull();
  });
});

describe('Brief 209 — opening the request sheet is unchanged', () => {
  it.each([
    ['hero', 'hero' as const, '[data-request-cta-primary]'],
    ['row', 'row' as const, '[data-request-cta="row"]'],
    ['button', 'button' as const, '[data-request-cta="button"]'],
  ])('%s: onBeforeOpen runs first, then the sheet opens with the prefill and the home-club flag', (_n, variant, sel) => {
    vi.useFakeTimers();
    const before = vi.fn();
    render(<><SheetProbe /><RequestCourseCTA variant={variant} prefillName=" Tandjh " homeClub onBeforeOpen={before} /></>);
    fireEvent.click(q(sel));
    expect(before).toHaveBeenCalledTimes(1);
    expect(q('[data-probe]').dataset.open).toBe('false');
    act(() => { vi.advanceTimersByTime(0); });
    const probe = q('[data-probe]');
    expect(probe.dataset.open).toBe('true');
    expect(probe.dataset.prefill).toBe('Tandjh');
    expect(probe.dataset.home).toBe('true');
  });
  it('an ordinary course request leaves the home-club flag off', () => {
    vi.useFakeTimers();
    render(<><SheetProbe /><RequestCourseCTA variant="hero" prefillName="Tandjh" /></>);
    fireEvent.click(q('[data-request-cta-primary]'));
    act(() => { vi.advanceTimersByTime(0); });
    expect(q('[data-probe]').dataset.home).toBe('false');
    expect(q('[data-probe]').dataset.open).toBe('true');
  });
});

describe('Brief 209 §2 — the row', () => {
  it('a white pin on the 8% tile, title, subtitle and a muted chevron', () => {
    render(<RequestCourseCTA variant="row" />);
    const row = q('[data-request-cta="row"]');
    expect(row.style.minHeight).toBe('56px');
    expect(row.style.padding).toBe('8px 0px');
    expect(row.style.gap).toBe('12px');
    const tile = q('[data-request-row-icon]');
    expect(tile.style.width).toBe('42px');
    expect(tile.style.height).toBe('42px');
    expect(tile.style.borderRadius).toBe('12px');
    expect(tile.style.background).toBe('rgba(255, 255, 255, 0.08)');
    const pin = tile.querySelector('svg.lucide-map-pin') as SVGElement;
    expect(pin.getAttribute('width')).toBe('20');
    expect(pin.getAttribute('stroke')).toBe('#F8FAFC');
    expect(pin.getAttribute('stroke-width')).toBe('2.25');
    const title = q('[data-request-row-title]');
    expect(title.style.fontSize).toBe('14px');
    expect(title.style.fontWeight).toBe('600');
    expect(getComputedStyle(title).color).toBe(INK);
    const sub = q('[data-request-row-subtitle]');
    expect(sub.style.fontSize).toBe('12px');
    expect(sub.style.marginTop).toBe('2px');
    expect(getComputedStyle(sub).color).toBe(MUTE);
    for (const el of [title, sub]) {
      expect(el.style.whiteSpace).toBe('nowrap');
      expect(el.style.textOverflow).toBe('ellipsis');
      expect(el.style.overflow).toBe('hidden');
    }
    const chev = row.querySelector('svg.lucide-chevron-right') as SVGElement;
    expect(chev.getAttribute('width')).toBe('16');
    expect(chev.getAttribute('stroke')).toBe('rgba(248,250,252,.42)');
    expect(row.lastElementChild).toBe(chev);
    expect(keys()).toEqual(expect.arrayContaining(['request.row.title', 'request.row.subtitle']));
  });
});

describe('Brief 209 §3 — the small button', () => {
  it('is dark with an inset hairline, white text and a white plus', () => {
    render(<RequestCourseCTA variant="button" />);
    const b = q('[data-request-cta="button"]');
    expect(getComputedStyle(b).backgroundColor).toBe('rgb(28, 28, 33)');
    expect(b.style.boxShadow).toBe('inset 0 0 0 1px rgba(255,255,255,.1)');
    expect(getComputedStyle(b).color).toBe(INK);
    expect(b.style.height).toBe('44px');
    expect(b.style.padding).toBe('0px 16px');
    expect(b.style.borderRadius).toBe('12px');
    expect(b.style.fontSize).toBe('14px');
    expect(b.style.fontWeight).toBe('600');
    expect(b.style.gap).toBe('8px');
    expect(b.className).not.toMatch(/bg-white|border-slate|text-slate/);
    const plus = b.querySelector('svg.lucide-plus') as SVGElement;
    expect(plus.getAttribute('width')).toBe('18');
    expect(plus.getAttribute('stroke')).toBe('#F8FAFC');
    expect(keys()).toContain('request.buttonCta');
  });
});

describe('Brief 209 — nothing overflows a 320pt screen', () => {
  it('the tile and everything in it can shrink, and a long query wraps', () => {
    render(<div style={{ width: 288 }}><RequestCourseCTA variant="hero" prefillName="Llanfairpwllgwyngyllgogerychwyrndrobwll" /></div>);
    const card = q('[data-request-cta="hero"]');
    expect(card.style.width).toBe('100%');
    expect(['0', '0px']).toContain(card.style.minWidth);
    expect(card.style.boxSizing).toBe('border-box');
    expect(q('[data-request-title]').style.overflowWrap).toBe('anywhere');
    card.querySelectorAll<HTMLElement>('*').forEach(el => {
      expect(el.style.whiteSpace).not.toBe('nowrap');
      expect(['', '0', '0px']).toContain(el.style.minWidth);
      expect(/^\d+px$/.test(el.style.width) ? parseInt(el.style.width, 10) <= 248 : true).toBe(true);
    });
    card.querySelectorAll('svg').forEach(svg => expect((svg as unknown as HTMLElement).style.flex).toMatch(/none|0 0 auto/));
  });
  it('the small button cannot exceed its container', () => {
    render(<RequestCourseCTA variant="button" />);
    expect(q('[data-request-cta="button"]').style.maxWidth).toBe('100%');
  });
});

describe('Brief 209 — standing rules', () => {
  it('only weights 400/500/600/700 appear', () => {
    const weights = [...SRC.matchAll(/fontWeight:\s*(\d+)/g)].map(m => Number(m[1]));
    expect(weights.length).toBeGreaterThan(0);
    weights.forEach(w => expect([400, 500, 600, 700]).toContain(w));
  });
  it('press feedback is opacity only: nothing changes size', () => {
    expect(SRC).not.toMatch(/active:[\w-]*scale|whileTap|scale\(/);
    for (const sel of ['hero', 'row', 'button'] as const) {
      cleanup();
      render(<RequestCourseCTA variant={sel} />);
      const el = sel === 'hero' ? q('[data-request-cta-primary]') : q(`[data-request-cta="${sel}"]`);
      expect(el.className).toMatch(/active:opacity-90/);
    }
  });
});

describe('Brief 209 §5 — the one new key', () => {
  const read = (loc: string) => JSON.parse(readFileSync(join(process.cwd(), `src/locales/${loc}/courses.json`), 'utf8')).request.hero.eyebrow as string;
  it.each(['en', 'de', 'es', 'ja', 'ko', 'en-XA'])('%s carries request.hero.eyebrow', (loc) => {
    const v = read(loc);
    expect(typeof v).toBe('string');
    expect(v.length).toBeGreaterThan(0);
  });
  it.each(['en', 'de', 'es', 'ja', 'ko'])('%s writes the brand lowercase', (loc) => {
    expect(read(loc)).toContain('clbhouz');
    expect(read(loc)).not.toMatch(/Clbhouz|CLBHOUZ/);
  });
  it('the pseudo-locale follows that file\'s bracketed style', () => {
    expect(read('en-XA')).toMatch(/^\[~~.+~~\]$/);
  });
});

describe('Brief 209 §7 — the course search sheet empty state', () => {
  it('the pin above "No courses found" renders no amber: white pin on a 42px white-tint tile', () => {
    const sheet = readFileSync(join(process.cwd(), 'src/components/courses/CourseSearchSheet.tsx'), 'utf8');
    const start = sheet.indexOf('data-course-search-empty-icon');
    expect(start).toBeGreaterThan(-1);
    const block = sheet.slice(sheet.lastIndexOf('<div className="py-12 text-center">', start), sheet.indexOf('<RequestCourseCTA', start));
    expect(block).toContain('No courses found');
    expect(block).not.toMatch(AMBER);
    const icon = block.slice(block.indexOf('data-course-search-empty-icon'), block.indexOf('</div>'));
    expect(icon).toContain("width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(255,255,255,.08)'");
    expect(icon).toContain("<MapPin className=\"w-5 h-5\" style={{ color: 'rgba(248,250,252,.62)' }} />");
  });
});
