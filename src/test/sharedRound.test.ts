import { describe, expect, it } from 'vitest';
import {
  computeDifferential,
  readPlayDate,
  readRedirectTarget,
  readScoreDetails,
  readShareLink,
  scoreDetailsRequest,
} from '../../supabase/functions/_shared/sharedRound';

// Ben's redacted reference round (1 Jan 2027), field names and nesting exact.
const SCORES = [4, 4, 3, 4, 4, 3, 4, 3, 4, 5, 2, 5, 4, 5, 4, 5, 5, 5]; // 33 out, 40 in
function payload(over: Record<string, unknown> = {}) {
  const p: Record<string, unknown> = {
    TotalHoles: 18, TotalScoreText: '73 (73)', TotalPar: '68',
    ScoreOwnerName: 'REDACTED', ScoreOwnerHandicap: '2.0',
    PlayDate: '30/12/2026', CourseName: 'Sundridge Park-West Course', Marker: 'White',
    Slope: 127, Adjustments: null, Pcc: 0.0, CaptureDate: null,
    HCDiff: '4.2', HandicapIndex: '2.0', CourseRating: '68.3',
    CountedInHandicap: false, ConsideredInHandicap: false, ShowDetails: false,
    CourseHandicapText: '3', CourseHandicap: 3, AdjustedGross: 73,
    RoundStatsResponse: null, StablefordPoints: 34,
  };
  SCORES.forEach((s, i) => {
    p[`Hole${i + 1}Score`] = String(s);
    p[`Hole${i + 1}Par`] = '4';
    p[`Hole${i + 1}Distance`] = '362';
    p[`Hole${i + 1}Alias`] = String(i + 1);
  });
  return { ...p, ...over };
}

describe('shared score links', () => {
  it('reads the short form on all four sites without touching the token', () => {
    for (const host of ['englandgolf.org', 'golfireland.ie', 'scottishgolf.org', 'walesgolf.org']) {
      expect(readShareLink(`https://www.${host}/p/app-score/QUJDZGVm`)).toEqual({
        kind: 'short', host, url: `https://www.${host}/p/app-score/QUJDZGVm`,
      });
    }
  });

  it('reads the canonical form with a score code of any length', () => {
    for (const code of ['12345678', '123456789']) {
      expect(readShareLink(`https://www.englandgolf.org/score?mode=view&scoreid=4242&scorecode=${code}`)).toEqual({
        kind: 'canonical', ref: { host: 'englandgolf.org', scoreId: '4242', scoreCode: code },
      });
    }
  });

  it('refuses anything that is not a score link', () => {
    for (const bad of [
      'https://www.bbc.co.uk/sport/golf',
      'https://www.englandgolf.org/news',
      'http://www.englandgolf.org/p/app-score/QUJD',
      'https://englandgolf.org.evil.com/p/app-score/QUJD',
      'https://user@www.englandgolf.org/p/app-score/QUJD',
      'https://www.englandgolf.org:8443/p/app-score/QUJD',
      'https://www.englandgolf.org/score?mode=view&scoreid=12a&scorecode=1',
      'https://www.englandgolf.org/score?mode=view&scoreid=12',
      'not a url', '', null, 42,
    ]) {
      expect(readShareLink(bad)).toBeNull();
    }
  });

  it('follows a redirect only to a score link on the same site', () => {
    const from = { host: 'englandgolf.org' as const, url: 'https://www.englandgolf.org/p/app-score/QUJD' };
    expect(readRedirectTarget(from, '/score?mode=view&scoreid=77&scorecode=123456789')).toEqual({
      host: 'englandgolf.org', scoreId: '77', scoreCode: '123456789',
    });
    expect(readRedirectTarget(from, 'https://www.golfireland.ie/score?mode=view&scoreid=77&scorecode=1')).toBeNull();
    expect(readRedirectTarget(from, 'https://169.254.169.254/score?scoreid=1&scorecode=1')).toBeNull();
    expect(readRedirectTarget(from, '/login')).toBeNull();
    expect(readRedirectTarget(from, null)).toBeNull();
  });

  it('builds the stateless details request Ben specified', () => {
    const req = scoreDetailsRequest({ host: 'scottishgolf.org', scoreId: '77', scoreCode: '12345678' });
    expect(req.url).toBe('https://www.scottishgolf.org/api/Score/GetMyScoreDetails');
    expect(req.init.method).toBe('POST');
    expect(req.init.headers).toEqual({ 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' });
    expect(JSON.parse(req.init.body)).toEqual({ ScoreId: '77', ScoreCode: '12345678' });
  });
});

describe('shared round details', () => {
  it('reads the reference round', () => {
    const r = readScoreDetails(payload());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.round.playDate).toBe('2026-12-30');
    expect(r.round.courseName).toBe('Sundridge Park-West Course');
    expect(r.round.marker).toBe('White');
    expect(r.round.totalHoles).toBe(18);
    expect(r.round.actualGross).toBe(73);
    expect(r.round.adjustedGross).toBe(73);
    expect(r.round.courseRating).toBe(68.3);
    expect(r.round.slope).toBe(127);
    expect(r.round.stablefordPoints).toBe(34);
    expect(r.round.courseHandicap).toBe(3);
    expect(r.round.holes).toHaveLength(18);
    expect(r.round.holes[10]).toEqual({ holeNo: 11, alias: '11', par: 4, strokes: 2, distance: 362 });
  });

  it('computes the differential and never takes HCDiff', () => {
    const plain = readScoreDetails(payload({ HCDiff: '99.9' }));
    expect(plain.ok && plain.round.differential).toBe(4.2);
    // With a PCC of 1 the payload's HCDiff would still say 4.2; ours must not.
    const adjusted = readScoreDetails(payload({ Pcc: 1.0, HCDiff: '4.2' }));
    expect(adjusted.ok && adjusted.round.differential).toBe(3.3);
    expect(computeDifferential(73, 68.3, 127, 0)).toBe(4.2);
    expect(computeDifferential(73, 68.3, 0, 0)).toBeNull();
    expect(computeDifferential(null, 68.3, 127, 0)).toBeNull();
  });

  it('keeps HandicapIndex as the index before the round only', () => {
    const r = readScoreDetails(payload());
    expect(r.ok && r.round.indexBeforeRound).toBe(2.0);
    expect(r.ok && Object.keys(r.round)).not.toContain('handicapIndex');
  });

  it('carries none of the three handicap flags', () => {
    const r = readScoreDetails(payload({ CountedInHandicap: true, ConsideredInHandicap: true, ShowDetails: true }));
    expect(r.ok).toBe(true);
    const keys = JSON.stringify(r).toLowerCase();
    expect(keys).not.toContain('counted');
    expect(keys).not.toContain('considered');
    expect(keys).not.toContain('showdetails');
    expect(keys).not.toContain('hcdiff');
  });

  it('uses actual strokes and leaves the gross empty on an incomplete card', () => {
    const r = readScoreDetails(payload({ Hole7Score: '' }));
    expect(r.ok && r.round.holes[6].strokes).toBeNull();
    expect(r.ok && r.round.actualGross).toBeNull();
    const ace = readScoreDetails(payload({ Hole3Score: '1' }));
    expect(ace.ok && ace.round.actualGross).toBe(71);
  });

  it('survives a round with no shot tracking', () => {
    expect(readScoreDetails(payload({ RoundStatsResponse: null })).ok).toBe(true);
  });

  it('treats a null or empty answer as an invalid or expired link', () => {
    expect(readScoreDetails(null)).toEqual({ ok: false, reason: 'invalid_link' });
    expect(readScoreDetails(undefined)).toEqual({ ok: false, reason: 'invalid_link' });
    expect(readScoreDetails('')).toEqual({ ok: false, reason: 'invalid_link' });
  });

  it('refuses an answer it cannot read rather than guessing', () => {
    expect(readScoreDetails(payload({ PlayDate: '2026-12-30' }))).toEqual({ ok: false, reason: 'unreadable' });
    expect(readScoreDetails(payload({ PlayDate: '31/02/2026' }))).toEqual({ ok: false, reason: 'unreadable' });
    expect(readScoreDetails(payload({ CourseName: ' ' }))).toEqual({ ok: false, reason: 'unreadable' });
    expect(readScoreDetails([])).toEqual({ ok: false, reason: 'unreadable' });
    expect(readPlayDate('01/02/2027')).toBe('2027-02-01');
  });
});
