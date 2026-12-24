/* eslint-disable react-refresh/only-export-components -- a browser-only screenshot entry, never hot-reloaded. */
/** Browser-only screenshot fixture for Brief 252 (rulings R7); not imported by
 * the app or registered as a route. The runner (src/test/brief252Shots.browser.py)
 * serves its entry document locally at 375px. Every piece is the app's own
 * component; the reads are stubbed by the runner. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PlayedCard } from '@/components/courses/browse/RegionRails';
import { groupActivity } from '@/components/courses/browse/WhoPlayingSection';
import type { PlayedCourse, PlayedRoundRow } from '@/components/courses/browse/usePlayedRounds';
import { ProLabel } from '@/features/pro-verification/ProLabel';
import { StatusPlate } from '@/features/honours/StatusPlate';
import { ComposerAddRound, ComposerAttachRound, ComposerCourseBlock, ComposerRoundsSheet } from '@/features/post-v2/components/golf/ComposerGolf';
import { COURSE_NOTE_LEAD, COURSE_NOTE_TAIL, roundCourseReason, type ComposerRound } from '@/features/post-v2/lib/composerGolfRules';
import type { HoleShape } from '@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes';
import { HoleMarks, HoleMarksKey } from '@/features/tourhub/leaderboard/BoardRound';
import { ScoreMark } from '@/features/courses/_shared/ScoreMark';
import '@/features/pro-verification/status-mark.css';
import '@/features/pro-verification/pro-status-controls.css';
import '@/styles/post-wizard128.css';
import '@/index.css';

const LONG = new URLSearchParams(window.location.search).get('name') || 'Christopher Featherstonehaugh-Montgomery';
const course = (id: string, name: string): PlayedCourse => ({ id, name, imageUrl: null, region: 'Kent', subCountry: 'England', country: 'Britain & Ireland', continent: 'Europe', lat: null, lng: null });
const round: PlayedRoundRow = { whs_score_id: 'r1', course_id: 'c-round', course_name: null, play_date: '2026-12-22', user_id: 'long', display_name: LONG, profile_photo_url: null, gross_score: 78, course_par: 70, total_count: 1 };
const review = { id: 'v1', course_id: 'c-review', user_id: 'pro', rating: 8.5, review: 'Text', created_at: '2026-12-22T12:00:00Z' };
const post = { id: 'p1', course_id: 'c-posts', user_id: 'long', actor_type: 'personal', tagged_course_ids: [], created_at: '2026-12-22T13:00:00Z' };
const faces = new Map([['long', { displayName: LONG, username: null, photoUrl: null }], ['pro', { displayName: LONG, username: null, photoUrl: null }]]);

/* The mock's round: Royal St George's, 78 (+8), 38 out and 40 in. */
const STROKES = [3, 5, 3, 6, 3, 4, 5, 4, 5, 4, 4, 5, 4, 6, 4, 4, 3, 6];
const PARS = [4, 4, 3, 4, 4, 3, 5, 4, 4, 4, 4, 4, 4, 5, 4, 3, 3, 4];
const holes = STROKES.map((strokes, i) => ({ holeNo: i + 1, par: PARS[i], strokes, sheetStrokes: strokes }));
const shape = { coursePar: 70, series: [], beads: [], played: 18, birdies: 2, holes } as unknown as HoleShape;
const NOW = new Date('2026-12-24T10:00:00');
const r = (id: string, name: string, day: string, gross: number, par: number, played = 18): ComposerRound => ({ whs_score_id: id, course_id: `c-${id}`, course_name: name, play_date: day, gross_score: gross, course_par: par, holes_played: played });
const ROUNDS = [r('a', "Royal St George's Golf Club", '2026-12-20', 78, 70), r('b', 'Sundridge Park Golf Club (East)', '2026-12-17', 81, 69), r('c', 'Sundridge Park Golf Club (West)', '2026-12-07', 84, 69), r('d', 'Swinley Forest Golf Club', '2026-12-02', 41, 34, 9), r('e', 'Royal Ashdown Forest Golf Club', '2026-11-29', 86, 72)];
const RSG = { id: 'c-a', name: "Royal St George's Golf Club", sub_country: 'England', country: 'Britain & Ireland' } as never;
const noop = () => {};
const sheet = new URLSearchParams(window.location.search).get('sheet') === '1';

const Frame: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <div data-scene={id} className="pw128" style={{ position: 'relative', padding: '12px 16px', background: '#0A0A0C' }}>{children}</div>
);
const CourseAndRound: React.FC<{ note?: boolean }> = ({ note }) => (
  <>
    <ComposerCourseBlock course={RSG} reason={roundCourseReason('2026-12-20', NOW)} suggestions={[]} hole={null} tags={[]} holes={[]} onChange={noop} onPick={noop} onHole={noop} onTags={noop} />
    {note && <div className="composer-course-note" data-testid="composer-course-note">{COURSE_NOTE_LEAD}<b>Royal St George's</b>{COURSE_NOTE_TAIL}</div>}
    <ComposerAttachRound round={ROUNDS[0]} on onToggle={noop} onDifferent={noop} shape={shape} hole={null} />
  </>
);
const sizes = ['small', 'large', 'big'] as const;

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter>
      <div data-shot style={{ width: 375, background: '#000', color: '#F8FAFC' }}>
        {sheet ? (
          <Frame id="frame2"><ComposerAddRound round={ROUNDS[0]} onChoose={noop} /><ComposerRoundsSheet open onClose={noop} rounds={ROUNDS} onPick={noop} attachedId="a" now={NOW} /></Frame>
        ) : (
          <>
            <div data-scene="tiles" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
              <PlayedCard group={groupActivity([round], [], [], faces)[0]} course={course('c-round', 'Royal Cinque Ports Golf Club')} homeCountry="England" autoplayGroup="b252" onOpen={noop} />
              <PlayedCard group={groupActivity([], [], [review], faces)[0]} course={course('c-review', 'Littlestone Golf Club')} homeCountry="England" autoplayGroup="b252" onOpen={noop} />
              <PlayedCard group={groupActivity([], [post], [], faces)[0]} course={course('c-posts', 'Prince’s Golf Club')} homeCountry="England" autoplayGroup="b252" onOpen={noop} />
            </div>
            <div data-scene="badges" style={{ padding: 16, display: 'grid', gap: 14 }}>
              <div data-row="12" style={{ display: 'flex', gap: 14, alignItems: 'center' }}><ProLabel size="small" />{(['top1', 'top5'] as const).map((t) => <span key={t} className="st-mark" data-size="small"><StatusPlate tier={t} size="small" /></span>)}</div>
              <div data-row="16" style={{ display: 'flex', gap: 14, alignItems: 'center' }}><ProLabel size="large" /><StatusPlate tier="top1" size="small" /><StatusPlate tier="top5" size="small" /></div>
              <div data-row="18" style={{ display: 'flex', gap: 14, alignItems: 'center' }}><span className="pro-island-cell"><ProLabel size="large" /></span></div>
              {sizes.slice(1).map((s) => <div key={s} data-row={s} style={{ display: 'flex', gap: 14, alignItems: 'center' }}><StatusPlate tier="top1" size={s} /><StatusPlate tier="top5" size={s} /></div>)}
            </div>
            <Frame id="frame1"><ComposerAddRound round={ROUNDS[0]} onChoose={noop} /></Frame>
            <Frame id="frame3"><CourseAndRound /></Frame>
            <Frame id="frame4"><CourseAndRound note /></Frame>
            <div data-scene="colours" style={{ padding: 16, background: '#131317' }}>
              <div data-marks="post" style={{ display: 'grid' }}><HoleMarks holes={holes.map((h) => ({ strokes: h.strokes, par: h.par }))} surface="#131317" /></div>
              <HoleMarksKey surface="#131317" padX={0} />
              <div data-marks="scorecard" style={{ display: 'flex', flexWrap: 'wrap', gap: 2, marginTop: 16 }}>
                {holes.map((h) => <span key={h.holeNo} data-sc={h.strokes - h.par}><ScoreMark strokes={h.strokes} par={h.par} size={24} numeralSize={13.5} surface="dark" glassDoubleRings /></span>)}
              </div>
            </div>
          </>
        )}
      </div>
    </MemoryRouter>
  </QueryClientProvider>,
);
