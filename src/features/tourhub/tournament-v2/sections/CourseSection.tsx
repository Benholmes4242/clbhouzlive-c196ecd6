/**
 * CourseSection - "The Course" tournament section.
 *
 * One Panel that states its sample, names the hardest and easiest holes with
 * their to-par figures, and previews the FOUR MOST NOTABLE holes (two playing
 * hardest, two playing easiest) using the analytical TournamentHoleRow - the
 * course page's row family minus the member marker and the SI column. "See all 18 holes" opens the 75dvh sheet.
 * Section self-hides when the RPC reports unavailable coverage.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { SECTION_TITLE, SECTION_EYEBROW, SECTION_TITLE_GAP, FIGS as TFIGS } from '@/lib/tokens/type';
import {
  useTournamentHoleAnalysis,
  type TournamentHole,
} from '../data/useTournamentHoleAnalysis';
import { FONT } from '../../_shared/tokens';
import { A, CAPTION, KICKER, LABEL, Panel } from '@/features/courses/components/holes/analytical/tokens';
import {
  TournamentHoleRow,
  TourHoleRampLegend,
  TOUR_PREVIEW_COUNT,
  buildTourHoleScale,
  tourBucketShares,
  DistributionStrip,
} from './TournamentHoleRow';
import { formatNumber } from '@/i18n/format';
import { HolesSheet } from './HolesHybridSheet';
export { HolesSheet } from './HolesHybridSheet';
import { analyticsEvents } from '@/utils/analyticsEvents';


interface Props { tournamentId: string }


export function CourseSection({ tournamentId }: Props) {
  const { t } = useTranslation(['tourhub', 'courses']);
  // Preview always represents the full tournament (all rounds combined).
  const { data } = useTournamentHoleAnalysis(tournamentId, null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const holes = data?.holes ?? [];
  const played = holes.filter((h) => Number.isFinite(h.avg_to_par));
  if (!data?.available || played.length === 0) return null;

  const sorted = [...played].sort((a, b) => b.avg_to_par - a.avg_to_par);
  const hardest = sorted[0];
  const easiest = sorted[sorted.length - 1];
  const totalPlayers = data.total_players ?? 0;

  // The marker domain spans ALL EIGHTEEN played holes, so a tick further right
  // always means a harder hole. Never per visible row.
  const scale = buildTourHoleScale(played);
  /**
   * How the course is playing, before a single row is read: the per-hole counts
   * summed across every played hole. The preview panel is always all rounds.
   */
  const previewShares = tourBucketShares(played);

  /**
   * The four most notable holes: two playing hardest, two playing easiest,
   * hardest first. Holes 1-4 is an arbitrary window - nothing about how a
   * course is playing lives in its opening four. Mid-round, preview whatever
   * has data.
   */
  const preview = (() => {
    if (sorted.length <= TOUR_PREVIEW_COUNT) return sorted;
    return [sorted[0], sorted[1], sorted[sorted.length - 2], sorted[sorted.length - 1]];
  })();

  const togglePreview = (holeNo: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(holeNo)) next.delete(holeNo);
      else {
        next.add(holeNo);
        void analyticsEvents.track('tour_tournament_hole_expanded', {
          tournament_id: tournamentId,
          hole_no: holeNo,
          round: null,
          from: 'preview',
        });
      }
      return next;
    });
  };

  const openSheet = () => {
    setOpen(true);
    void analyticsEvents.track('tour_tournament_holes_opened', { tournament_id: tournamentId });
  };

  return (
    <div style={{ padding: '0 16px 4px', marginTop: 16 }}>
      <Panel
        kicker={t('tournament.course.title', { ns: 'tourhub' })}
        aside={t('tournament.course.fromPlayers', {
          ns: 'tourhub',
          count: totalPlayers,
          formattedCount: formatNumber(totalPlayers),
        })}
        footer={t('tournament.course.seeAllHoles', { ns: 'tourhub', defaultValue: 'See all 18 holes' })}
        onOpen={openSheet}
      >
        {hardest.hole_no !== easiest.hole_no && <CourseComparison hardest={hardest} easiest={easiest} />}
        {previewShares && <><SectionKicker text={t('tournament.course.distributionKicker', { ns: 'tourhub' })} /><DistributionStrip shares={previewShares} /></>}
        <TourHoleRampLegend />
        <SectionKicker text={t('tournament.course.rowsKicker', { ns: 'tourhub' })} />
        {preview.map((h, i) => (
          <TournamentHoleRow
            key={h.hole_no}
            row={h}
            scale={scale}
            totalHoles={played.length}
            open={expanded.has(h.hole_no)}
            onToggle={() => togglePreview(h.hole_no)}
            last={i === preview.length - 1}
          />
        ))}
      </Panel>

      <HolesSheet
        open={open}
        onClose={() => setOpen(false)}
        tournamentId={tournamentId}
        roundsPresent={data.rounds_present ?? []}
      />
    </div>
  );
}


function SectionKicker({ text }: { text: string }) {
  const { i18n } = useTranslation();
  const cjk = /^(ja|ko)/.test(i18n.language);
  return <div data-eyebrow="course-section-1" style={{ ...LABEL, color: A.INK, fontSize: 10, letterSpacing: cjk ? 0 : '0.12em', textTransform: cjk ? 'none' : 'uppercase', margin: '14px 0 8px' }}>{text}</div>;
}

function CourseComparison({ hardest, easiest }: { hardest: TournamentHole; easiest: TournamentHole }) {
  const { t } = useTranslation(['tourhub', 'courses']);
  const tenths = Math.round(Math.abs(hardest.avg_to_par - easiest.avg_to_par) * 10);
  const gap = tenths % 10 === 0 ? String(tenths / 10) : `${Math.floor(tenths / 10)}.${tenths % 10}`;
  const key = tenths > 0 && tenths < 10 ? 'tournament.course.comparisonTenths' : 'tournament.course.comparison';
  return (
    <div style={{ fontSize: 14, fontWeight: 400, color: A.BODY, lineHeight: 1.5, marginBottom: 8 }}>
      {t(key, { ns: 'tourhub', hardest: t('tournament.course.holeN', { ns: 'tourhub', n: hardest.hole_no }), easiest: t('tournament.course.holeN', { ns: 'tourhub', n: easiest.hole_no }), gap, tenths })}
    </div>
  );
}
