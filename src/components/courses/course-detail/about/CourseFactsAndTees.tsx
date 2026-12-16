/**
 * BRIEF_COURSE_TAB_REBUILD §3.1 + §3.2 — THE FACTS and TEES.
 *
 * This replaces the TOP HALF of CourseCardPanel on the Course tab: the giant
 * slope figure, the "+21 vs standard slope of 113" line, the 55–155 slider and
 * the sentence about higher handicaps. Four numbers say it.
 *
 * CourseCardPanel is NOT deleted — it still renders its own sheet elsewhere and
 * is left untouched in the codebase.
 *
 * Brief 85: ov48 segmented tee switcher, reference sub-lines, the viewer's
 * course handicap card (teesRules.ts) and a bar-less caption.
 *
 * CRITICAL — THE TEE PICKER. This is the ONLY place in the app a member can
 * change their tee. The remembered-tee storage key is `tee-card:{courseId}`,
 * reached through `storageKey()` in ../../../../features/courses/components/holes/teePreference.
 * The literal string is NOT restated here and MUST NOT change: if it moves, every
 * member silently loses their remembered tee. Selection resolution
 * (`resolveDefaultTee`) and the pick instrumentation
 * (`course_card_tee_changed`) are the same ones CourseCardPanel used, so the
 * move is invisible to members and leaves no instrumentation gap.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useProfileData } from '@/hooks/useProfileData';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { formatNumber } from '@/i18n/format';
import { useCourseTeeSets, type TeeSet } from '@/features/courses/hooks/useCourseTeeSets';
import {
  resolveDefaultTee,
  storageKey,
} from '@/features/courses/components/holes/teePreference';
import { AboutSection } from './AboutSection';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useOwnHandicapState } from '@/lib/whs/useOwnHandicapState';
import { courseHandicap, formatCourseHandicap, formatIndex, signedInt, signedOne, teeDot, teePhrase, teeDisplayName, TEE_NAME_FULL_MAX } from './teesRules';
import '@/styles/tour-overview-hybrid.css';
import './tees85.css';
import './states87.css';
import { TEE_CHANGED_EVENT } from './useHeroReferenceLine';
import { useTranslation } from 'react-i18next';


interface Props {
  courseId: string | undefined;
  /** Brief 208 §9: the course and club names a stored tee name may carry
   *  after a dash; dropped for display only (teeDisplayName). */
  courseName?: string | null;
  clubName?: string | null;
}

export const CourseFactsAndTees: React.FC<Props> = ({ courseId, courseName = null, clubName = null }) => {
  const { t } = useTranslation('courses');
  const { profile } = useProfileData();
  const { user } = useSupabaseSession();
  const hcp = useOwnHandicapState(user?.id);
  const { data } = useCourseTeeSets(courseId);
  const tees = useMemo<TeeSet[]>(() => data ?? [], [data]);

  const [picked, setPicked] = useState<string | null>(null);
  const shown = (label: string) => teeDisplayName(label, [courseName, clubName]);
  const switcherRef = useRef<HTMLDivElement>(null);

  const resolved = useMemo<string>(() => {
    if (!courseId || tees.length === 0) return '';
    return resolveDefaultTee(tees, courseId, profile?.gender ?? null);
  }, [courseId, tees, profile?.gender]);

  const activeLabel = picked && tees.some((x) => x.tee_label === picked) ? picked : resolved;
  const active = useMemo<TeeSet | null>(() => {
    if (tees.length === 0) return null;
    return tees.find((x) => x.tee_label === activeLabel) ?? tees[0];
  }, [tees, activeLabel]);

  const pickTee = (label: string) => {
    setPicked(label);
    try {
      window.localStorage.setItem(storageKey(courseId ?? ''), label);
    } catch {
      /* private mode — the selection is in-memory only */
    }
    window.dispatchEvent(new Event(TEE_CHANGED_EVENT));
    analyticsEvents.track('course_card_tee_changed', {
      course_id: courseId ?? null,
      tee_label: label,
    });
  };

  /* Brief 208 §9: the selected pill is brought into view inside its own row
     (the row scrolls sideways; the page does not move). */
  const activeKey = active?.tee_label ?? '';
  useEffect(() => {
    const row = switcherRef.current;
    const on = row?.querySelector<HTMLElement>('button[aria-pressed="true"]');
    if (!row || !on || row.scrollWidth <= row.clientWidth) return;
    const left = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
    row.scrollTo?.({ left: Math.max(0, left), behavior: 'auto' });
  }, [activeKey, tees.length]);

  // §3.1 / §10 — NO CARD DATA, NO SECTIONS. Not zeros, not dashes: absent.
  if (!active) return null;
  const single = tees.length === 1;

  const slope =
    active.slope_rating && active.slope_rating > 0 ? Math.round(active.slope_rating) : null;
  const rating =
    active.course_rating && active.course_rating > 0 ? active.course_rating.toFixed(1) : null;
  const par = active.par_total && active.par_total > 0 ? String(active.par_total) : null;
  const yards =
    active.total_yards != null && Number.isFinite(active.total_yards) && active.total_yards > 0
      ? formatNumber(Math.round(active.total_yards))
      : null;

  const parN = par ? Number(par) : null;
  const ratingN = active.course_rating && active.course_rating > 0 ? active.course_rating : null;
  const tiles: { key: string; label: string; value: string; sub: string | null; subValue?: string }[] = [];
  if (par) tiles.push({ key: 'par', label: 'Par', value: par, sub: null });
  if (rating)
    tiles.push({
      key: 'rating', label: 'Rating', value: rating,
      subValue: parN != null && ratingN != null ? signedOne(ratingN - parN) : undefined,
      sub: parN != null && ratingN != null
        ? t('courseDetail.tees.vsPar', { defaultValue: '{{v}} vs par', v: signedOne(ratingN - parN) })
        : null,
    });
  if (yards) tiles.push({ key: 'yards', label: 'Yards', value: yards, sub: null });
  if (slope != null)
    tiles.push({
      key: 'slope', label: 'Slope', value: String(slope),
      subValue: signedInt(slope - 113),
      sub: t('courseDetail.tees.vs113', { defaultValue: '{{v}} vs 113', v: signedInt(slope - 113) }),
    });

  const teeRows = [...tees]
    .map((tee) => ({
      tee,
      slope: tee.slope_rating && tee.slope_rating > 0 ? Math.round(tee.slope_rating) : null,
    }))
    // Hardest first; unrated tees to the bottom, then longest first.
    .sort(
      (a, b) =>
        (b.slope ?? -1) - (a.slope ?? -1) || (b.tee.total_yards ?? 0) - (a.tee.total_yards ?? 0),
    );

  /* The spread note is DERIVED from the sets' own slopes, nothing illustrative. */
  const slopes = teeRows.map((r) => r.slope).filter((v): v is number => v != null);
  const spread = slopes.length >= 2 ? Math.max(...slopes) - Math.min(...slopes) : null;
  const sets = formatNumber(teeRows.length);
  const spreadText =
    spread == null
      ? null
      : spread === 0
        ? t('courseDetail.tees.spreadNone')
        : spread === 1
          ? t('courseDetail.tees.spreadOne', { sets })
          : t('courseDetail.tees.spread', { points: formatNumber(spread), sets });

  /* Brief 85 §4 — the viewer's course handicap. Supersedes the old "nothing on
     this tab may be viewer-scoped" note for this one card: the index is the
     same connected current index the top island shows (useOwnHandicapState),
     and the card is absent when signed out, without an index, for verified
     pros (no own-handicap presentation) or when the tee lacks rating/slope/par. */
  const index = user && hcp.connected && !hcp.noHandicap && hcp.trend?.current != null
    ? Number(hcp.trend.current)
    : null;
  const ch = courseHandicap(index, active.slope_rating, ratingN, parN);
  const teeName = shown(active.tee_label).toLowerCase();
  const tee = teePhrase(shown(active.tee_label));
  const youLine = ch == null || index == null
    ? null
    : ch < 0
      ? t('courseDetail.tees.youGive', { defaultValue: 'Shots you give the course off the {{tee}}, from your {{index}} index', tee, index: formatIndex(index) })
      : t('courseDetail.tees.youGet', { defaultValue: 'Shots you get off the {{tee}}, from your {{index}} index', tee, index: formatIndex(index) });

  return (
    <AboutSection ov48Head kicker={t('courseDetail.tees.kicker')} title={single ? t('courseDetail.tees.titleOne', { defaultValue: 'What it plays to' }) : t('courseDetail.tees.title')}>
      <div className="cp85" data-tees85>
        {single ? (
          /* Brief 87 S8 — one set: a label, never a one-button switcher. */
          <p className="cp87-onetee" data-tee-single>
            <b>{shown(active.tee_label)}</b>
            {active.total_yards != null && active.total_yards > 0 ? ` \u00B7 ${formatNumber(Math.round(active.total_yards))} yds` : null}
          </p>
        ) : (
        <div ref={switcherRef} className="cp85-tees" data-tee-switcher data-scroll={teeRows.length > 4 ? '' : undefined} role="group">
          {teeRows.map(({ tee }) => {
            const on = tee.tee_label === active.tee_label;
            const dot = teeDot(tee.tee_label);
            return (
              <button key={tee.tee_label} type="button" onClick={() => pickTee(tee.tee_label)} aria-pressed={on}>
                <b>
                  <i aria-hidden="true" data-tee-dot style={{ background: dot.color, boxShadow: dot.ring ? '0 0 0 1px rgba(255,255,255,.5)' : undefined }} />
                  <span data-tee-name data-tee-long={shown(tee.tee_label).length > TEE_NAME_FULL_MAX || undefined}>{shown(tee.tee_label)}</span>
                </b>
                {tee.total_yards != null && tee.total_yards > 0 ? (
                  <small>{t('courseDetail.tees.yds', { defaultValue: '{{y}} yds', y: formatNumber(Math.round(tee.total_yards)) })}</small>
                ) : null}
              </button>
            );
          })}
        </div>
        )}
        {tiles.length > 0 ? (
          <div data-testid="tee-selected-strip" className="ov48-tiles cp85-tiles">
            {tiles.map((f) => (
              <div key={f.key} className="ov48-tile" data-tee-tile={f.key}>
                <b>{f.value}</b>
                <span className="ov48-tile-label">{f.label}</span>
                <small data-tee-sub={f.sub ? f.key : undefined} data-tee-sub-value={f.subValue ?? undefined}>{f.sub ?? '\u00a0'}</small>
              </div>
            ))}
          </div>
        ) : null}
        {ch != null && youLine ? (
          <div className="cp85-you" data-course-handicap data-course-handicap-mode={ch < 0 ? 'give' : 'get'} data-course-handicap-index={formatIndex(index as number)} data-course-handicap-tee={teeName} data-course-handicap-phrase={tee}>
            <b data-course-handicap-value>{formatCourseHandicap(ch)}</b>
            <div>
              <div className="cp85-you-label">{t('courseDetail.tees.youLabel', { defaultValue: 'Your course handicap' })}</div>
              <div className="cp85-you-line">{youLine}</div>
            </div>
          </div>
        ) : null}
        {spreadText ? <p className="cp85-said" data-tee-spread>{spreadText}</p> : null}
      </div>
    </AboutSection>
  );
};

export default CourseFactsAndTees;
