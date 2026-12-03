/**
 * Brief 89 — You tab rules (mock91). Pure rules from you89Rules plus two
 * source scans (branch C zero rounds, colour rule).
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

import {
  againstTitle, edgeState, edgeTitle, fieldVerdictForm, formState, projectionForm, reachMarkTone, sparkDomain,
  verdictFigure, verdictLadder, verdictTitle,
} from '@/components/courses/course-detail/you/you89Rules';
import type { Aggregate, Season } from '@/lib/courseYou/youDerivations';

const agg = (avgOverPar: number | null, count = 10): Aggregate => ({ count, avgGross: null, avgOverPar, overParCount: count, best: 70 });
const season = (avgOverPar: number): Season => ({ year: 2026, ...agg(avgOverPar, 8) });
const base = { year: 2026, season: null, bestSeason: false, lifetime: agg(9), rounds: 41, fieldExcl: 16.1 };

describe('verdictTitle', () => {
  it('best season claims the year', () => {
    expect(verdictTitle({ ...base, season: season(6.7), bestSeason: true })).toMatch(/^2026 /);
  });
  it('better, worse and level by the rounded gap', () => {
    expect(verdictTitle(base)).toMatch(/^Seven shots better/);
    expect(verdictTitle({ ...base, fieldExcl: 4 })).toMatch(/^Five shots worse/);
    expect(verdictTitle({ ...base, fieldExcl: 9.49 })).toMatch(/^Level/);
    expect(verdictTitle({ ...base, fieldExcl: 8.51 })).toMatch(/^Level/);
    expect(verdictTitle({ ...base, fieldExcl: 9.5 })).not.toMatch(/^Level/);
  });
  it('one shot is singular', () => {
    expect(verdictTitle({ ...base, fieldExcl: 10 })).toBe('One shot better than the field here');
  });
  it('no field figure names the rounds', () => {
    expect(verdictTitle({ ...base, fieldExcl: null, rounds: 1 })).toBe('Your one round here');
    expect(verdictTitle({ ...base, fieldExcl: null, rounds: 6 })).toBe('Your six rounds here');
  });
});

describe('verdictFigure', () => {
  it('season, one round, lifetime', () => {
    expect(verdictFigure({ season: season(6.7), rounds: 41 })).toBe('season');
    expect(verdictFigure({ season: null, rounds: 1 })).toBe('one');
    expect(verdictFigure({ season: null, rounds: 41 })).toBe('lifetime');
  });
});

describe('verdict ladder: the last row is the amber one', () => {
  const last = (rows: ReturnType<typeof verdictLadder>) => rows.map((r) => r.amber);
  it('with a season', () => {
    const rows = verdictLadder({ ...base, season: season(6.7) });
    expect(rows.map((r) => r.kind)).toEqual(['field', 'lifetime', 'season']);
    expect(last(rows)).toEqual([false, false, true]);
  });
  it('lifetime only', () => {
    expect(last(verdictLadder(base))).toEqual([false, true]);
  });
  it('one round', () => {
    const rows = verdictLadder({ ...base, rounds: 1 });
    expect(rows.map((r) => r.kind)).toEqual(['field', 'you']);
    expect(last(rows)).toEqual([false, true]);
  });
});

describe('edgeState', () => {
  const e = (n: number) => [{ timesPlayed: n }, { timesPlayed: 0 }];
  it('totals only / one / thin / chart', () => {
    expect(edgeState(0, [])).toBe('totals');
    expect(edgeState(18, e(1))).toBe('one');
    expect(edgeState(18, e(2))).toBe('thin');
    expect(edgeState(18, e(4))).toBe('thin');
    expect(edgeState(18, e(5))).toBe('chart');
  });
});

describe('edgeTitle', () => {
  const m = (k: number) => Array.from({ length: k }, () => ({}) as never);
  it('all ahead / some behind / unmeasured', () => {
    expect(edgeTitle(18, { behind: [], unmeasured: 0, measured: m(18) })).toBe('You beat the field on all eighteen');
    expect(edgeTitle(18, { behind: m(3), unmeasured: 0, measured: m(18) })).toBe('You beat the field on fifteen of eighteen');
    expect(edgeTitle(18, { behind: [], unmeasured: 2, measured: m(16) })).toBe('You beat the field on every hole measured');
  });
});

describe('formState and the sparkline span', () => {
  it('twenty / some / none', () => {
    expect(formState(20)).toBe('twenty');
    expect(formState(19)).toBe('some');
    expect(formState(5)).toBe('some');
    expect(formState(4)).toBe('none');
  });
  it('spans at least 14 strokes, centred', () => {
    expect(sparkDomain([78, 80])).toEqual({ lo: 72, hi: 86 });
    expect(sparkDomain([70, 100])).toEqual({ lo: 70, hi: 100 });
  });
});

describe('reachMarkTone', () => {
  it('held amber, rank 1 amber, gross not held ink, other label', () => {
    expect(reachMarkTone({ key: 'gross', held: true })).toBe('amber');
    expect(reachMarkTone({ key: 'stab', rank: 1 })).toBe('amber');
    expect(reachMarkTone({ key: 'gross', held: false })).toBe('ink');
    expect(reachMarkTone({ key: 'stab', rank: 21 })).toBe('label');
  });
});

describe('againstTitle at the ±5 boundaries', () => {
  it('harder below −5, easier above +5, same within', () => {
    expect(againstTitle(56.9, 62)).toBe('titleHarder');
    expect(againstTitle(57, 62)).toBe('titleSame');
    expect(againstTitle(67, 62)).toBe('titleSame');
    expect(againstTitle(67.1, 62)).toBe('titleEasier');
  });
});

describe('fieldVerdictForm', () => {
  it('1 / 3 / 5 rounds', () => {
    expect(fieldVerdictForm(1)).toBe('one');
    expect(fieldVerdictForm(3)).toBe('few');
    expect(fieldVerdictForm(5)).toBe('field');
  });
});

describe('projection zero-round form', () => {
  it('selected when total_rounds is 0', () => {
    expect(projectionForm('full', 0)).toBe('zero');
    expect(projectionForm('handicap_only', 0)).toBe('zero');
    expect(projectionForm('full', 12)).toBe('full');
    expect(projectionForm('compare', 0)).toBe('compare');
  });
});

const read = (f: string) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('source scans', () => {
  it('U5: Won and lost values are one decimal below five rounds, signed2 at five or more', () => {
    expect(read('src/components/courses/course-detail/you/WonAndLostSection.tsx')).toContain("const dp = sample === 'field' ? 2 : 1;");
  });
  it('branch C zero rounds renders no UpForGrabsSection', () => {
    const tab = read('src/components/courses/course-detail/CourseYouTab.tsx');
    expect(tab).not.toContain('{zeroRounds ? upForGrabs :');
    expect(tab.match(/<UpForGrabsSection/g)?.length).toBe(1);
  });
  it('colour rule: no IMPROVED / DRIFTED / Y.GOLD in ManySections, no amber kicker under you/', () => {
    const many = read('src/components/courses/course-detail/you/many/ManySections.tsx');
    expect(many).not.toMatch(/A\.IMPROVED|A\.DRIFTED|Y\.GOLD/);
    const dir = path.resolve(process.cwd(), 'src/components/courses/course-detail/you');
    const files: string[] = [];
    const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.tsx?$/.test(e.name) && files.push(path.join(d, e.name))));
    walk(dir);
    for (const f of files) expect(fs.readFileSync(f, 'utf8')).not.toMatch(/kickerColor=\{A\.AMBER\}/);
  });
});
